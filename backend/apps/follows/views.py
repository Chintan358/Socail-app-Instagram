from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.notifications.models import Notification
from apps.notifications.utils import create_notification
from apps.profiles.serializers import UserMiniSerializer

from .models import Follow

User = get_user_model()


class FollowToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, username):
        target = get_object_or_404(User, username__iexact=username, is_active=True)
        if target == request.user:
            raise ValidationError({"detail": "You cannot follow yourself."})

        target_profile = getattr(target, "profile", None)
        initial_status = (
            Follow.STATUS_PENDING
            if (target_profile and target_profile.is_private)
            else Follow.STATUS_ACCEPTED
        )
        follow, created = Follow.objects.get_or_create(
            follower=request.user,
            following=target,
            defaults={"status": initial_status},
        )
        if created and follow.status == Follow.STATUS_ACCEPTED:
            create_notification(
                recipient=target,
                actor=request.user,
                notification_type=Notification.TYPE_FOLLOW,
            )
        return Response(
            {"following": True, "status": follow.status},
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def delete(self, request, username):
        target = get_object_or_404(User, username__iexact=username)
        Follow.objects.filter(follower=request.user, following=target).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class FollowersListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserMiniSerializer

    def get_queryset(self):
        target = get_object_or_404(User, username__iexact=self.kwargs["username"])
        follower_ids = Follow.objects.filter(
            following=target, status=Follow.STATUS_ACCEPTED
        ).values_list("follower_id", flat=True)
        return User.objects.select_related("profile").filter(id__in=follower_ids)


class FollowingListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserMiniSerializer

    def get_queryset(self):
        target = get_object_or_404(User, username__iexact=self.kwargs["username"])
        following_ids = Follow.objects.filter(
            follower=target, status=Follow.STATUS_ACCEPTED
        ).values_list("following_id", flat=True)
        return User.objects.select_related("profile").filter(id__in=following_ids)
