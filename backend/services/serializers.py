from rest_framework import serializers
from .models import Booking, Service


class ServiceSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source="get_category_display", read_only=True)
    owner_username = serializers.CharField(source="owner.username", read_only=True, default="")

    class Meta:
        model = Service
        fields = [
            "id",
            "owner",
            "owner_username",
            "name",
            "category",
            "category_display",
            "description",
            "location",
            "price",
            "duration_or_unit",
            "capacity",
            "image_url",
            "is_available",
            "created_at",
            "updated_at",
        ]


class BookingSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    user_email = serializers.CharField(source="user.email", read_only=True)
    service_name = serializers.CharField(source="service.name", read_only=True)
    service_category = serializers.CharField(source="service.category", read_only=True)
    shop_owner_username = serializers.CharField(
        source="service.owner.username", read_only=True, default=""
    )
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "user",
            "username",
            "user_email",
            "service",
            "service_name",
            "service_category",
            "shop_owner_username",
            "booking_date",
            "time_slot",
            "guests",
            "contact_phone",
            "notes",
            "total_price",
            "status",
            "status_display",
            "created_at",
        ]
        read_only_fields = ["user", "total_price", "created_at"]
