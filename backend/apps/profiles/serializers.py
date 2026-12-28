from django.contrib.auth import get_user_model
from rest_framework import serializers

from apps.common.cloudinary_utils import (
    delete_cloudinary_image,
    upload_image_to_cloudinary,
)
from apps.follows.models import Follow

from .models import Profile

User = get_user_model()


class UserMiniSerializer(serializers.ModelSerializer):
    avatar_url = serializers.CharField(source="profile.avatar_url", read_only=True, default="")
    is_following = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ("id", "username", "full_name", "avatar_url", "is_following")

    def get_is_following(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated or request.user == obj:
            return False
        prefetched = getattr(obj, "_is_following", None)
        if prefetched is not None:
            return prefetched
        return Follow.objects.filter(
            follower=request.user, following=obj, status=Follow.STATUS_ACCEPTED
        ).exists()


class ProfileSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source="user.id", read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    email = serializers.SerializerMethodField()
    date_joined = serializers.DateTimeField(source="user.date_joined", read_only=True)
    followers_count = serializers.SerializerMethodField()
    following_count = serializers.SerializerMethodField()
    posts_count = serializers.SerializerMethodField()
    is_following = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = (
            "id",
            "username",
            "full_name",
            "email",
            "avatar_url",
            "bio",
            "website",
            "location",
            "date_of_birth",
            "is_private",
            "date_joined",
            "followers_count",
            "following_count",
            "posts_count",
            "is_following",
        )

    def get_email(self, obj):
        request = self.context.get("request")
        if request and request.user == obj.user:
            return obj.user.email
        return None

    def get_followers_count(self, obj):
        return obj.user.followers_set.filter(status=Follow.STATUS_ACCEPTED).count()

    def get_following_count(self, obj):
        return obj.user.following_set.filter(status=Follow.STATUS_ACCEPTED).count()

    def get_posts_count(self, obj):
        return obj.user.posts.count()

    def get_is_following(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated or request.user == obj.user:
            return False
        return Follow.objects.filter(
            follower=request.user, following=obj.user, status=Follow.STATUS_ACCEPTED
        ).exists()


class ProfileUpdateSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(max_length=150, required=False)
    avatar = serializers.ImageField(write_only=True, required=False)

    class Meta:
        model = Profile
        fields = (
            "full_name",
            "bio",
            "website",
            "location",
            "date_of_birth",
            "is_private",
            "avatar",
        )

    def update(self, instance, validated_data):
        full_name = validated_data.pop("full_name", None)
        avatar = validated_data.pop("avatar", None)

        if full_name is not None:
            instance.user.full_name = full_name.strip()
            instance.user.save(update_fields=["full_name"])

        if avatar is not None:
            old_public_id = instance.avatar_public_id
            url, public_id = upload_image_to_cloudinary(avatar, folder="lumina/avatars")
            instance.avatar_url = url
            instance.avatar_public_id = public_id
            if old_public_id:
                delete_cloudinary_image(old_public_id)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance
