from django.conf import settings
from django.db import models


class UserProfile(models.Model):
    ROLE_USER = "user"
    ROLE_SHOP = "shop"
    ROLE_ADMIN = "admin"
    ROLE_CHOICES = [
        (ROLE_USER, "Customer"),
        (ROLE_SHOP, "Shop Owner"),
        (ROLE_ADMIN, "Admin"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile"
    )
    role = models.CharField(max_length=16, choices=ROLE_CHOICES, default=ROLE_USER, db_index=True)
    shop_name = models.CharField(max_length=150, blank=True)

    def __str__(self):
        return f"{self.user.username} ({self.role})"
