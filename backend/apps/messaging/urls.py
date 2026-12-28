from django.urls import path

from .views import (
    ConversationListCreateView,
    ConversationMessagesListView,
    SendMessageView,
)

urlpatterns = [
    path("conversations/", ConversationListCreateView.as_view(), name="conversation-list-create"),
    path("conversations/<int:pk>/", ConversationMessagesListView.as_view(), name="conversation-messages"),
    path("conversations/<int:pk>/send/", SendMessageView.as_view(), name="conversation-send"),
]
