from django.urls import path

from .views import (
    ExploreListView,
    FeedListView,
    PostCreateView,
    PostDetailView,
    PostLikesListView,
    PostLikeToggleView,
    UserPostsListView,
)

urlpatterns = [
    path("feed/", FeedListView.as_view(), name="post-feed"),
    path("explore/", ExploreListView.as_view(), name="post-explore"),
    path("user/<str:username>/", UserPostsListView.as_view(), name="user-posts"),
    path("", PostCreateView.as_view(), name="post-create"),
    path("<int:pk>/", PostDetailView.as_view(), name="post-detail"),
    path("<int:pk>/like/", PostLikeToggleView.as_view(), name="post-like"),
    path("<int:pk>/likes/", PostLikesListView.as_view(), name="post-likes-list"),
]
