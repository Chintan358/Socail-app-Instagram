from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.posts.models import Post
from apps.profiles.models import Profile

User = get_user_model()


class BookmarkTests(APITestCase):
    def setUp(self):
        self.u1 = User.objects.create_user(
            email="b1@example.com", username="b1", full_name="B1", password="Password123!"
        )
        self.u2 = User.objects.create_user(
            email="b2@example.com", username="b2", full_name="B2", password="Password123!"
        )
        Profile.objects.create(user=self.u1)
        Profile.objects.create(user=self.u2)
        self.post = Post.objects.create(
            author=self.u1, image_url="https://example.com/b.jpg", image_public_id="b"
        )

    def test_bookmarks_are_private(self):
        self.client.force_authenticate(user=self.u1)
        res = self.client.post(reverse("bookmark-toggle", args=[self.post.id]))
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(len(self.client.get(reverse("bookmark-list")).data["results"]), 1)

        self.client.force_authenticate(user=self.u2)
        self.assertEqual(len(self.client.get(reverse("bookmark-list")).data["results"]), 0)
