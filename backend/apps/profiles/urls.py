from django.urls import path

from .views import (
    ProfileAvatarDeleteView,
    ProfileDetailView,
    ProfileMeUpdateView,
    UserSearchView,
    UserSuggestionsView,
)

urlpatterns = [
    path("profiles/me/", ProfileMeUpdateView.as_view(), name="profile-me"),
    path("profiles/me/avatar/", ProfileAvatarDeleteView.as_view(), name="profile-avatar-delete"),
    path("profiles/<str:username>/", ProfileDetailView.as_view(), name="profile-detail"),
    path("users/search/", UserSearchView.as_view(), name="user-search"),
    path("users/suggestions/", UserSuggestionsView.as_view(), name="user-suggestions"),
]
