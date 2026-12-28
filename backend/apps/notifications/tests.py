from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.posts.models import Post
from apps.profiles.models import Profile

User = get_user_model()


class NotificationTests(APITestCase):
    def setUp(self):
        self.u1 = User.objects.create_user(
            email="n1@example.com", username="n1", full_name="N1", password="Password123!"
        )
        self.u2 = User.objects.create_user(
            email="n2@example.com", username="n2", full_name="N2", password="Password123!"
        )
        Profile.objects.create(user=self.u1)
        Profile.objects.create(user=self.u2)
        self.post = Post.objects.create(
            author=self.u1, image_url="https://example.com/n.jpg", image_public_id="n"
        )

    def test_no_self_notification_and_mark_read(self):
        self.client.force_authenticate(user=self.u1)
        self.client.post(reverse("post-like", args=[self.post.id]))
        res_self = self.client.get(reverse("notification-list"))
        self.assertEqual(res_self.data["unread_count"], 0)

        self.client.force_authenticate(user=self.u2)
        self.client.post(reverse("post-like", args=[self.post.id]))

        self.client.force_authenticate(user=self.u1)
        res = self.client.get(reverse("notification-list"))
        self.assertEqual(res.data["unread_count"], 1)

        read_all = self.client.post(reverse("notification-read-all"))
        self.assertEqual(read_all.status_code, status.HTTP_200_OK)
        self.assertEqual(
            self.client.get(reverse("notification-list")).data["unread_count"], 0
        )
