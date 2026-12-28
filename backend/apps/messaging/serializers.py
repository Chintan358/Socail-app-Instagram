from rest_framework import serializers

from apps.profiles.serializers import UserMiniSerializer

from .models import Conversation, Message


class MessageSerializer(serializers.ModelSerializer):
    sender = UserMiniSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ("id", "conversation", "sender", "content", "created_at")
        read_only_fields = ("id", "conversation", "sender", "created_at")

    def validate_content(self, value):
        trimmed = value.strip()
        if not trimmed:
            raise serializers.ValidationError("Message cannot be empty.")
        return trimmed


class ConversationSerializer(serializers.ModelSerializer):
    other_user = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ("id", "other_user", "last_message", "unread_count", "updated_at")

    def get_other_user(self, obj):
        request = self.context.get("request")
        for member in obj.members.all():
            if not request or member.user != request.user:
                return UserMiniSerializer(member.user, context=self.context).data
        return None

    def get_last_message(self, obj):
        last = obj.messages.order_by("-created_at").first()
        return MessageSerializer(last, context=self.context).data if last else None

    def get_unread_count(self, obj):
        request = self.context.get("request")
        if not request:
            return 0
        membership = next(
            (m for m in obj.members.all() if m.user == request.user), None
        )
        if not membership:
            return 0
        qs = obj.messages.exclude(sender=request.user)
        if membership.last_read_at:
            qs = qs.filter(created_at__gt=membership.last_read_at)
        return qs.count()
