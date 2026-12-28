from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.posts.models import Post
from apps.profiles.models import Profile

User = get_user_model()


class CommentTests(APITestCase):
    def setUp(self):
        self.u1 = User.objects.create_user(
            email="c1@example.com", username="c1", full_name="C1", password="Password123!"
        )
        self.u2 = User.objects.create_user(
            email="c2@example.com", username="c2", full_name="C2", password="Password123!"
        )
        Profile.objects.create(user=self.u1)
        Profile.objects.create(user=self.u2)
        self.post = Post.objects.create(
            author=self.u1, image_url="https://example.com/a.jpg", image_public_id="a"
        )

    def test_comment_crud_and_permissions(self):
        self.client.force_authenticate(user=self.u2)
        res = self.client.post(
            reverse("post-comments", args=[self.post.id]),
            {"content": "Nice photo!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        cid = res.data["id"]

        # Empty comment rejected
        bad = self.client.post(
            reverse("post-comments", args=[self.post.id]),
            {"content": "   "},
            format="json",
        )
        self.assertEqual(bad.status_code, status.HTTP_400_BAD_REQUEST)

        # u1 cannot edit u2's comment
        self.client.force_authenticate(user=self.u1)
        forbidden = self.client.patch(
            reverse("comment-detail", args=[cid]), {"content": "Hacked"}, format="json"
        )
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)
