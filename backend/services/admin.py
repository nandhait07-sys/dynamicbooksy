from django.contrib import admin
from .models import Booking, Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "owner", "location", "price", "is_available", "created_at")
    list_filter = ("category", "is_available")
    search_fields = ("name", "location", "description", "owner__username")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "service", "booking_date", "time_slot", "guests", "status")
    list_filter = ("status", "booking_date")
    search_fields = ("user__username", "service__name", "contact_phone")
    actions = ["accept_bookings", "reject_bookings", "complete_bookings"]

    @admin.action(description="Accept selected bookings")
    def accept_bookings(self, request, queryset):
        updated = queryset.update(status="confirmed")
        self.message_user(request, f"{updated} booking(s) accepted.")

    @admin.action(description="Reject selected bookings")
    def reject_bookings(self, request, queryset):
        updated = queryset.update(status="cancelled")
        self.message_user(request, f"{updated} booking(s) rejected.")

    @admin.action(description="Mark selected bookings as completed")
    def complete_bookings(self, request, queryset):
        updated = queryset.update(status="completed")
        self.message_user(request, f"{updated} booking(s) completed.")
