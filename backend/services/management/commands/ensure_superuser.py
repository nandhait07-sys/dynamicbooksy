import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Create or reset the configured Django superuser"

    def handle(self, *args, **options):
        values = {
            "DJANGO_SUPERUSER_USERNAME": os.environ.get(
                "DJANGO_SUPERUSER_USERNAME", ""
            ).strip(),
            "DJANGO_SUPERUSER_EMAIL": os.environ.get(
                "DJANGO_SUPERUSER_EMAIL", ""
            ).strip(),
            "DJANGO_SUPERUSER_PASSWORD": os.environ.get(
                "DJANGO_SUPERUSER_PASSWORD", ""
            ).strip(),
        }
        missing = [name for name, value in values.items() if not value]
        if missing:
            self.stdout.write(
                f"ensure_superuser skipped: missing {', '.join(missing)}"
            )
            return

        user_model = get_user_model()
        user, created = user_model.objects.get_or_create(
            username=values["DJANGO_SUPERUSER_USERNAME"],
            defaults={
                "email": values["DJANGO_SUPERUSER_EMAIL"],
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
        )
        user.email = values["DJANGO_SUPERUSER_EMAIL"]
        user.is_staff = True
        user.is_superuser = True
        user.is_active = True
        user.set_password(values["DJANGO_SUPERUSER_PASSWORD"])
        user.save(
            update_fields=[
                "email",
                "password",
                "is_staff",
                "is_superuser",
                "is_active",
            ]
        )
        action = "created" if created else "updated"
        self.stdout.write(
            f"ensure_superuser: {action} {values['DJANGO_SUPERUSER_USERNAME']}"
        )

