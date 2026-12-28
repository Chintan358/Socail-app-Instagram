from django.contrib.auth import get_user_model
from django.db.models import Count
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.notifications.models import Notification
from apps.notifications.utils import create_notification

from .models import Conversation, ConversationMember, Message
from .serializers import ConversationSerializer, MessageSerializer

User = get_user_model()


def get_member_conversation_or_403(conversation_id, user):
    conversation = get_object_or_404(Conversation, pk=conversation_id)
    if not ConversationMember.objects.filter(
        conversation=conversation, user=user
    ).exists():
        raise PermissionDenied("You are not a participant in this conversation.")
    return conversation


class ConversationListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        conversations = (
            Conversation.objects.filter(members__user=request.user)
            .prefetch_related("members__user__profile", "messages__sender__profile")
            .distinct()
            .order_by("-updated_at")
        )
        serializer = ConversationSerializer(
            conversations, many=True, context={"request": request}
        )
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        username = (request.data.get("username") or "").strip()
        if not username:
            raise ValidationError({"username": "Target username is required."})

        target = get_object_or_404(User, username__iexact=username, is_active=True)
        if target == request.user:
            raise ValidationError({"username": "You cannot message yourself."})

        # Find existing 1-to-1 conversation between request.user and target
        existing = (
            Conversation.objects.filter(members__user=request.user)
            .filter(members__user=target)
            .annotate(member_count=Count("members", distinct=True))
            .filter(member_count=2)
            .first()
        )
        if existing:
            return Response(
                ConversationSerializer(existing, context={"request": request}).data,
                status=status.HTTP_200_OK,
            )

        conv = Conversation.objects.create()
        ConversationMember.objects.create(
            conversation=conv, user=request.user, last_read_at=timezone.now()
        )
        ConversationMember.objects.create(conversation=conv, user=target)
        return Response(
            ConversationSerializer(conv, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class ConversationMessagesListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MessageSerializer

    def get_queryset(self):
        conversation = get_member_conversation_or_403(
            self.kwargs["pk"], self.request.user
        )
        ConversationMember.objects.filter(
            conversation=conversation, user=self.request.user
        ).update(last_read_at=timezone.now())
        return Message.objects.filter(conversation=conversation).select_related(
            "sender", "sender__profile"
        )


class SendMessageView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        conversation = get_member_conversation_or_403(pk, request.user)
        serializer = MessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        msg = Message.objects.create(
            conversation=conversation,
            sender=request.user,
            content=serializer.validated_data["content"],
        )
        conversation.save(update_fields=["updated_at"])
        ConversationMember.objects.filter(
            conversation=conversation, user=request.user
        ).update(last_read_at=timezone.now())

        for member in conversation.members.exclude(user=request.user).select_related(
            "user"
        ):
            create_notification(
                recipient=member.user,
                actor=request.user,
                notification_type=Notification.TYPE_MESSAGE,
                conversation=conversation,
            )

        return Response(
            MessageSerializer(msg, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )
