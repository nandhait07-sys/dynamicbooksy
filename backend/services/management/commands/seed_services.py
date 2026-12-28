from django.core.management.base import BaseCommand
from services.models import Service


SEED_DATA = [
    {
        "name": "Classic Haircut & Styling",
        "category": "barber",
        "description": "Precision haircut, wash, and hot towel finish with experienced stylists.",
        "location": "Main Street Studio",
        "price": 350.00,
        "duration_or_unit": "45 mins",
        "capacity": 1,
        "image_url": "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=900",
    },
    {
        "name": "Royal Beard Trim & Grooming",
        "category": "barber",
        "description": "Razor sculpting, beard conditioning oil, and soothing face massage.",
        "location": "City Center Salon",
        "price": 250.00,
        "duration_or_unit": "30 mins",
        "capacity": 1,
        "image_url": "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=900",
    },
    {
        "name": "Deluxe Executive Room",
        "category": "hotel",
        "description": "Spacious king-size room with Wi-Fi, complimentary breakfast, and city view.",
        "location": "Grand Plaza Hotel",
        "price": 3200.00,
        "duration_or_unit": "per night",
        "capacity": 2,
        "image_url": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900",
    },
    {
        "name": "Premium Family Suite",
        "category": "hotel",
        "description": "Two-bedroom suite with lounge access, pool entry, and airport pickup.",
        "location": "Lakeside Retreat",
        "price": 5800.00,
        "duration_or_unit": "per night",
        "capacity": 4,
        "image_url": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=900",
    },
    {
        "name": "Emerald Grand Marriage Hall",
        "category": "hall",
        "description": "Fully air-conditioned banquet hall with stage, sound system, and dining area.",
        "location": "Ring Road Convention",
        "price": 45000.00,
        "duration_or_unit": "per day",
        "capacity": 500,
        "image_url": "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=900",
    },
    {
        "name": "Sapphire Conference & Party Hall",
        "category": "hall",
        "description": "Ideal for corporate meets, receptions, and birthday celebrations.",
        "location": "Tech Park Avenue",
        "price": 22000.00,
        "duration_or_unit": "per day",
        "capacity": 200,
        "image_url": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900",
    },
]


class Command(BaseCommand):
    help = "Seed initial Barber Shop, Hotel, and Function Hall services"

    def handle(self, *args, **options):
        created = 0
        for item in SEED_DATA:
            _, was_created = Service.objects.get_or_create(
                name=item["name"],
                category=item["category"],
                defaults=item,
            )
            if was_created:
                created += 1
        self.stdout.write(self.style.SUCCESS(f"Seed complete. Added {created} new services."))
