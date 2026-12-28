from django.contrib.auth import get_user_model
from django.db.models import Count, Exists, OuterRef, Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.bookmarks.models import Bookmark
from apps.common.cloudinary_utils import delete_cloudinary_image
from apps.common.permissions import IsOwnerOrReadOnly
from apps.follows.models import Follow
from apps.notifications.models import Notification
from apps.notifications.utils import create_notification
from apps.profiles.serializers import UserMiniSerializer

from .models import Like, Post
from .serializers import PostCreateSerializer, PostSerializer, PostUpdateSerializer

User = get_user_model()


def annotate_posts_queryset(queryset, user):
    return (
        queryset.select_related("author", "author__profile")
        .annotate(
            likes_count=Count("likes", distinct=True),
            comments_count=Count("comments", distinct=True),
            is_liked=Exists(Like.objects.filter(post=OuterRef("pk"), user=user)),
            is_bookmarked=Exists(
                Bookmark.objects.filter(post=OuterRef("pk"), user=user)
            ),
        )
        .order_by("-created_at")
    )


class FeedListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        following_ids = Follow.objects.filter(
            follower=self.request.user, status=Follow.STATUS_ACCEPTED
        ).values_list("following_id", flat=True)
        qs = Post.objects.filter(
            Q(author=self.request.user) | Q(author_id__in=following_ids)
        )
        return annotate_posts_queryset(qs, self.request.user)


class ExploreListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        qs = Post.objects.filter(author__profile__is_private=False)
        return annotate_posts_queryset(qs, self.request.user)


class UserPostsListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        target = get_object_or_404(User, username__iexact=self.kwargs["username"])
        qs = Post.objects.filter(author=target)
        return annotate_posts_queryset(qs, self.request.user)


class PostCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        post = serializer.save()
        annotated = annotate_posts_queryset(
            Post.objects.filter(pk=post.pk), request.user
        ).first()
        return Response(
            PostSerializer(annotated, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnly]

    def get_queryset(self):
        return annotate_posts_queryset(Post.objects.all(), self.request.user)

    def get_serializer_class(self):
        if self.request.method in ("PATCH", "PUT"):
            return PostUpdateSerializer
        return PostSerializer

    def update(self, request, *args, **kwargs):
        super().update(request, *args, **kwargs)
        post = self.get_object()
        return Response(
            PostSerializer(post, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )

    def perform_destroy(self, instance):
        public_id = instance.image_public_id
        instance.delete()
        delete_cloudinary_image(public_id)


class PostLikeToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        post = get_object_or_404(Post, pk=pk)
        like, created = Like.objects.get_or_create(user=request.user, post=post)
        if created:
            create_notification(
                recipient=post.author,
                actor=request.user,
                notification_type=Notification.TYPE_LIKE,
                post=post,
            )
        likes_count = post.likes.count()
        return Response(
            {"liked": True, "likes_count": likes_count},
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def delete(self, request, pk):
        post = get_object_or_404(Post, pk=pk)
        Like.objects.filter(user=request.user, post=post).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class PostLikesListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserMiniSerializer

    def get_queryset(self):
        post = get_object_or_404(Post, pk=self.kwargs["pk"])
        user_ids = Like.objects.filter(post=post).values_list("user_id", flat=True)
        return User.objects.select_related("profile").filter(id__in=user_ids)
