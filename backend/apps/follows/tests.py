from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.profiles.models import Profile

User = get_user_model()


class FollowTests(APITestCase):
    def setUp(self):
        self.u1 = User.objects.create_user(
            email="f1@example.com", username="f1", full_name="F1", password="Password123!"
        )
        self.u2 = User.objects.create_user(
            email="f2@example.com", username="f2", full_name="F2", password="Password123!"
        )
        Profile.objects.create(user=self.u1)
        Profile.objects.create(user=self.u2)

    def test_follow_unfollow_and_prevent_self_follow(self):
        self.client.force_authenticate(user=self.u1)
        self_follow = self.client.post(reverse("follow-toggle", args=["f1"]))
        self.assertEqual(self_follow.status_code, status.HTTP_400_BAD_REQUEST)

        ok = self.client.post(reverse("follow-toggle", args=["f2"]))
        self.assertEqual(ok.status_code, status.HTTP_201_CREATED)

        unfollow = self.client.delete(reverse("follow-toggle", args=["f2"]))
        self.assertEqual(unfollow.status_code, status.HTTP_204_NO_CONTENT)
