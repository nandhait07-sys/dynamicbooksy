# BookEasy v4 — Dynamic Multi-Service Booking Website (with Shop Owner Portal)

Includes all v3 features plus **Shop Owner / Vendor Login & Booking Acceptance**:
- **3 Roles:** Customer (`user`), Shop Owner (`shop`), Admin (`is_staff` / `admin`)
- **Shop Portal (`/shop`):** Shop owners sign in, view bookings for their own Barber Shop / Hotel / Function Hall listings, and **Accept**, **Reject**, or **Complete** bookings.
- **Admin Panel (`/admin`):** Full services CRUD + assign `owner` (shop user) to any service + manage all bookings.
- **Frontend:** React 18 (Vite) + Travelix-inspired purple/amber UI + Vercel SPA routing (`vercel.json`).
- **Backend:** Django REST Framework + JWT Auth + MySQL (`bookeasy_db`, `utf8mb4`).

## Quick Setup
1. MySQL:
   ```sql
   CREATE DATABASE bookeasy_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Backend:
   ```powershell
   cd backend
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   Copy-Item .env.example .env
   python manage.py makemigrations accounts services
   python manage.py migrate
   python manage.py seed_services
   python manage.py createsuperuser
   python manage.py runserver 127.0.0.1:8000
   ```
3. Frontend:
   ```powershell
   cd frontend
   npm install
   Copy-Item .env.example .env
   npm run dev -- --port 8080
   ```
