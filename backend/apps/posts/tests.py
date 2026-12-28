import io
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from apps.follows.models import Follow
from apps.posts.models import Post
from apps.profiles.models import Profile

User = get_user_model()


def make_test_image():
    buf = io.BytesIO()
    Image.new("RGB", (20, 20), color="red").save(buf, format="PNG")
    buf.seek(0)
    return SimpleUploadedFile("test.png", buf.read(), content_type="image/png")


class PostAndLikeTests(APITestCase):
    def setUp(self):
        self.u1 = User.objects.create_user(
            email="u1@example.com", username="u1", full_name="U1", password="Password123!"
        )
        self.u2 = User.objects.create_user(
            email="u2@example.com", username="u2", full_name="U2", password="Password123!"
        )
        Profile.objects.create(user=self.u1)
        Profile.objects.create(user=self.u2)

    @patch("apps.posts.serializers.upload_image_to_cloudinary")
    @patch("apps.posts.views.delete_cloudinary_image")
    def test_create_like_feed_and_delete_permissions(self, mock_del, mock_upload):
        mock_upload.return_value = ("https://res.cloudinary.com/demo/image/upload/sample.png", "lumina/posts/sample")
        self.client.force_authenticate(user=self.u1)

        res = self.client.post(
            reverse("post-create"),
            {"image": make_test_image(), "caption": "Hello world"},
            format="multipart",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        post_id = res.data["id"]

        # u2 follows u1 and sees post in feed
        Follow.objects.create(follower=self.u2, following=self.u1)
        self.client.force_authenticate(user=self.u2)
        feed_res = self.client.get(reverse("post-feed"))
        self.assertEqual(feed_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(feed_res.data["results"]), 1)

        # u2 likes post (idempotent)
        like_res = self.client.post(reverse("post-like", args=[post_id]))
        self.assertEqual(like_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(like_res.data["likes_count"], 1)

        # u2 cannot delete u1's post
        del_forbidden = self.client.delete(reverse("post-detail", args=[post_id]))
        self.assertEqual(del_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        # u1 can delete own post
        self.client.force_authenticate(user=self.u1)
        del_ok = self.client.delete(reverse("post-detail", args=[post_id]))
        self.assertEqual(del_ok.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Post.objects.filter(pk=post_id).exists())
        mock_del.assert_called_once_with("lumina/posts/sample")
