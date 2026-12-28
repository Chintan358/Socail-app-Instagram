from django.contrib import admin
from django.urls import include, path

from apps.accounts.views import HealthCheckView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/health/", HealthCheckView.as_view(), name="health-check"),
    path("api/v1/auth/", include("apps.accounts.urls")),
    path("api/v1/", include("apps.profiles.urls")),
    path("api/v1/posts/", include("apps.posts.urls")),
    path("api/v1/", include("apps.comments.urls")),
    path("api/v1/follows/", include("apps.follows.urls")),
    path("api/v1/bookmarks/", include("apps.bookmarks.urls")),
    path("api/v1/notifications/", include("apps.notifications.urls")),
    path("api/v1/messages/", include("apps.messaging.urls")),
]
