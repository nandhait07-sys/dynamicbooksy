from django.db.models import Q
from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from accounts.models import UserProfile
from .models import Booking, Service
from .serializers import BookingSerializer, ServiceSerializer


def _is_shop_owner(user):
    if not user or not user.is_authenticated:
        return False
    profile = getattr(user, "profile", None)
    return bool(profile and profile.role == UserProfile.ROLE_SHOP)


class IsAdminOrShopOwnerOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        user = request.user
        return bool(user and user.is_authenticated and (user.is_staff or _is_shop_owner(user)))

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        user = request.user
        if user.is_staff:
            return True
        return bool(_is_shop_owner(user) and obj.owner_id == user.id)


class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.select_related("owner").all()
    serializer_class = ServiceSerializer
    permission_classes = [IsAdminOrShopOwnerOrReadOnly]

    def get_queryset(self):
        queryset = Service.objects.select_related("owner").all()
        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")
        only_available = self.request.query_params.get("available")
        mine = self.request.query_params.get("mine")

        if mine == "true" and self.request.user.is_authenticated:
            if self.request.user.is_staff:
                return queryset
            queryset = queryset.filter(owner=self.request.user)
        if category and category != "all":
            queryset = queryset.filter(category=category)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(location__icontains=search)
                | Q(description__icontains=search)
            )
        if only_available == "true":
            queryset = queryset.filter(is_available=True)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        if user.is_staff:
            serializer.save(owner=serializer.validated_data.get("owner") or user)
        else:
            serializer.save(owner=user)


class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Booking.objects.select_related("user", "service", "service__owner").all()
        if _is_shop_owner(user):
            return Booking.objects.select_related("user", "service", "service__owner").filter(
                Q(service__owner=user) | Q(user=user)
            ).distinct()
        return Booking.objects.select_related("user", "service", "service__owner").filter(user=user)

    def perform_create(self, serializer):
        service = serializer.validated_data["service"]
        guests = serializer.validated_data.get("guests", 1)
        multiplier = 1 if service.category == "hall" else guests
        total_price = service.price * multiplier
        serializer.save(user=self.request.user, total_price=total_price)

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        user = request.user
        new_status = request.data.get("status")
        is_owner = instance.service.owner_id == user.id

        if user.is_staff or (_is_shop_owner(user) and is_owner):
            if new_status not in ("pending", "confirmed", "completed", "cancelled"):
                return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)
            return super().partial_update(request, *args, **kwargs)

        if instance.user_id == user.id and new_status == "cancelled":
            return super().partial_update(request, *args, **kwargs)

        raise PermissionDenied("Only admins or the assigned shop owner can accept/manage this booking.")

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        user = request.user
        is_owner = instance.service.owner_id == user.id
        if not (user.is_staff or (_is_shop_owner(user) and is_owner) or instance.user_id == user.id):
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)
