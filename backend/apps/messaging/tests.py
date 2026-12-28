from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.profiles.models import Profile

User = get_user_model()


class MessagingTests(APITestCase):
    def setUp(self):
        self.u1 = User.objects.create_user(
            email="m1@example.com", username="m1", full_name="M1", password="Password123!"
        )
        self.u2 = User.objects.create_user(
            email="m2@example.com", username="m2", full_name="M2", password="Password123!"
        )
        self.u3 = User.objects.create_user(
            email="m3@example.com", username="m3", full_name="M3", password="Password123!"
        )
        Profile.objects.create(user=self.u1)
        Profile.objects.create(user=self.u2)
        Profile.objects.create(user=self.u3)

    def test_conversation_access_control(self):
        self.client.force_authenticate(user=self.u1)
        conv_res = self.client.post(
            reverse("conversation-list-create"), {"username": "m2"}, format="json"
        )
        self.assertEqual(conv_res.status_code, status.HTTP_201_CREATED)
        cid = conv_res.data["id"]

        send_res = self.client.post(
            reverse("conversation-send", args=[cid]), {"content": "Hey m2!"}, format="json"
        )
        self.assertEqual(send_res.status_code, status.HTTP_201_CREATED)

        # u3 cannot access u1<->u2 conversation
        self.client.force_authenticate(user=self.u3)
        forbidden = self.client.get(reverse("conversation-messages", args=[cid]))
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)
