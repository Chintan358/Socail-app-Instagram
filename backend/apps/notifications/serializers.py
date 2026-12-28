from rest_framework import serializers

from apps.profiles.serializers import UserMiniSerializer

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    actor = UserMiniSerializer(read_only=True)
    post_id = serializers.IntegerField(source="post.id", read_only=True, allow_null=True)
    conversation_id = serializers.IntegerField(
        source="conversation.id", read_only=True, allow_null=True
    )

    class Meta:
        model = Notification
        fields = (
            "id",
            "actor",
            "notification_type",
            "post_id",
            "conversation_id",
            "is_read",
            "created_at",
        )
