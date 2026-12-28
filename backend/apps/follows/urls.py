from django.urls import path

from .views import FollowersListView, FollowingListView, FollowToggleView

urlpatterns = [
    path("<str:username>/", FollowToggleView.as_view(), name="follow-toggle"),
    path("<str:username>/followers/", FollowersListView.as_view(), name="followers-list"),
    path("<str:username>/following/", FollowingListView.as_view(), name="following-list"),
]
