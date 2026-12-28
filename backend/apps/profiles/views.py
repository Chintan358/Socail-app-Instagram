from django.contrib.auth import get_user_model
from django.db.models import Exists, OuterRef, Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.cloudinary_utils import delete_cloudinary_image
from apps.follows.models import Follow

from .models import Profile
from .serializers import ProfileSerializer, ProfileUpdateSerializer, UserMiniSerializer

User = get_user_model()


class ProfileDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, username):
        user = get_object_or_404(
            User.objects.select_related("profile"), username__iexact=username
        )
        profile, _ = Profile.objects.get_or_create(user=user)
        return Response(
            ProfileSerializer(profile, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )


class ProfileMeUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile, _ = Profile.objects.get_or_create(user=request.user)
        return Response(
            ProfileSerializer(profile, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )

    def patch(self, request):
        profile, _ = Profile.objects.get_or_create(user=request.user)
        serializer = ProfileUpdateSerializer(
            profile, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        updated = serializer.save()
        return Response(
            ProfileSerializer(updated, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )


class ProfileAvatarDeleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        profile, _ = Profile.objects.get_or_create(user=request.user)
        if profile.avatar_public_id:
            delete_cloudinary_image(profile.avatar_public_id)
        profile.avatar_url = ""
        profile.avatar_public_id = ""
        profile.save(update_fields=["avatar_url", "avatar_public_id"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class UserSearchView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserMiniSerializer

    def get_queryset(self):
        q = self.request.query_params.get("q", "").strip()
        if not q:
            return User.objects.none()
        return (
            User.objects.select_related("profile")
            .filter(
                Q(username__icontains=q) | Q(full_name__icontains=q),
                is_active=True,
            )
            .annotate(
                _is_following=Exists(
                    Follow.objects.filter(
                        follower=self.request.user,
                        following=OuterRef("pk"),
                        status=Follow.STATUS_ACCEPTED,
                    )
                )
            )
            .order_by("username")
        )


class UserSuggestionsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserMiniSerializer
    pagination_class = None

    def get_queryset(self):
        following_ids = Follow.objects.filter(
            follower=self.request.user
        ).values_list("following_id", flat=True)
        return (
            User.objects.select_related("profile")
            .filter(is_active=True)
            .exclude(id=self.request.user.id)
            .exclude(id__in=following_ids)
            .order_by("-date_joined")[:5]
        )
