from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.profiles.models import Profile

User = get_user_model()


class ProfileTests(APITestCase):
    def setUp(self):
        self.u1 = User.objects.create_user(
            email="u1@example.com", username="user1", full_name="User One", password="Password123!"
        )
        self.u2 = User.objects.create_user(
            email="u2@example.com", username="user2", full_name="User Two", password="Password123!"
        )
        Profile.objects.create(user=self.u1)
        Profile.objects.create(user=self.u2)

    def test_update_own_profile_and_search(self):
        self.client.force_authenticate(user=self.u1)
        res = self.client.patch(
            reverse("profile-me"),
            {"bio": "Photographer", "location": "NYC"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["bio"], "Photographer")

        # Search
        res_search = self.client.get(reverse("user-search"), {"q": "Two"})
        self.assertEqual(res_search.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_search.data["results"]), 1)
        self.assertEqual(res_search.data["results"][0]["username"], "user2")
