from rest_framework import serializers

from apps.common.cloudinary_utils import upload_image_to_cloudinary
from apps.profiles.serializers import UserMiniSerializer

from .models import Post


class PostSerializer(serializers.ModelSerializer):
    author = UserMiniSerializer(read_only=True)
    likes_count = serializers.IntegerField(read_only=True, default=0)
    comments_count = serializers.IntegerField(read_only=True, default=0)
    is_liked = serializers.BooleanField(read_only=True, default=False)
    is_bookmarked = serializers.BooleanField(read_only=True, default=False)

    class Meta:
        model = Post
        fields = (
            "id",
            "author",
            "image_url",
            "caption",
            "likes_count",
            "comments_count",
            "is_liked",
            "is_bookmarked",
            "created_at",
            "updated_at",
        )


class PostCreateSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(write_only=True)

    class Meta:
        model = Post
        fields = ("image", "caption")

    def create(self, validated_data):
        image = validated_data.pop("image")
        url, public_id = upload_image_to_cloudinary(image, folder="lumina/posts")
        return Post.objects.create(
            author=self.context["request"].user,
            image_url=url,
            image_public_id=public_id,
            caption=validated_data.get("caption", "").strip(),
        )


class PostUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Post
        fields = ("caption",)
