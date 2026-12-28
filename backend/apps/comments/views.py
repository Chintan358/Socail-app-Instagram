from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions

from apps.common.permissions import IsOwnerOrReadOnly
from apps.notifications.models import Notification
from apps.notifications.utils import create_notification
from apps.posts.models import Post

from .models import Comment
from .serializers import CommentSerializer


class PostCommentListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CommentSerializer

    def get_queryset(self):
        post = get_object_or_404(Post, pk=self.kwargs["post_id"])
        return Comment.objects.filter(post=post).select_related(
            "author", "author__profile"
        )

    def perform_create(self, serializer):
        post = get_object_or_404(Post, pk=self.kwargs["post_id"])
        comment = serializer.save(author=self.request.user, post=post)
        create_notification(
            recipient=post.author,
            actor=self.request.user,
            notification_type=Notification.TYPE_COMMENT,
            post=post,
        )
        return comment


class CommentDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnly]
    serializer_class = CommentSerializer
    queryset = Comment.objects.select_related("author", "author__profile")
