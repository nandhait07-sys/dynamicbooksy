from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(request):
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path("", health_check, name="health-check"),
    path("health/", health_check, name="health"),
    path("admin/", admin.site.urls),
    path("auth/", include("accounts.urls")),
    path("api/", include("services.urls")),
]

