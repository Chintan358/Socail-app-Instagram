from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.posts.models import Post
from apps.posts.serializers import PostSerializer
from apps.posts.views import annotate_posts_queryset

from .models import Bookmark


class BookmarkListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        post_ids = Bookmark.objects.filter(user=self.request.user).values_list(
            "post_id", flat=True
        )
        return annotate_posts_queryset(
            Post.objects.filter(id__in=post_ids), self.request.user
        )


class BookmarkToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, post_id):
        post = get_object_or_404(Post, pk=post_id)
        _, created = Bookmark.objects.get_or_create(user=request.user, post=post)
        return Response(
            {"bookmarked": True},
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def delete(self, request, post_id):
        post = get_object_or_404(Post, pk=post_id)
        Bookmark.objects.filter(user=request.user, post=post).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
