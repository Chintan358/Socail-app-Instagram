from .models import Notification


def create_notification(
    *, recipient, actor, notification_type, post=None, conversation=None
):
    """Create a notification while preventing self-notifications."""
    if not recipient or not actor or recipient == actor:
        return None
    return Notification.objects.create(
        recipient=recipient,
        actor=actor,
        notification_type=notification_type,
        post=post,
        conversation=conversation,
    )
