from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class AuthTests(APITestCase):
    def test_register_and_login_with_email_or_username(self):
        reg_url = reverse("auth-register")
        payload = {
            "full_name": "Alice Smith",
            "username": "alice_s",
            "email": "alice@example.com",
            "password": "StrongPassword123!",
            "confirm_password": "StrongPassword123!",
        }
        res = self.client.post(reg_url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)
        self.assertEqual(res.data["user"]["username"], "alice_s")

        # Login with username
        login_url = reverse("auth-login")
        res_user = self.client.post(
            login_url,
            {"identifier": "alice_s", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(res_user.status_code, status.HTTP_200_OK)

        # Login with email
        res_email = self.client.post(
            login_url,
            {"identifier": "ALICE@example.com", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(res_email.status_code, status.HTTP_200_OK)

        # Token refresh
        refresh_url = reverse("auth-token-refresh")
        res_ref = self.client.post(
            refresh_url, {"refresh": res_email.data["refresh"]}, format="json"
        )
        self.assertEqual(res_ref.status_code, status.HTTP_200_OK)
        self.assertIn("access", res_ref.data)

    def test_change_password_and_protected_me(self):
        user = User.objects.create_user(
            email="bob@example.com",
            username="bob",
            full_name="Bob",
            password="OldPassword123!",
        )
        me_url = reverse("auth-me")
        self.assertEqual(
            self.client.get(me_url).status_code, status.HTTP_401_UNAUTHORIZED
        )

        self.client.force_authenticate(user=user)
        res = self.client.get(me_url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        change_url = reverse("auth-password-change")
        res_chg = self.client.post(
            change_url,
            {
                "current_password": "OldPassword123!",
                "new_password": "NewPassword456!",
                "confirm_password": "NewPassword456!",
            },
            format="json",
        )
        self.assertEqual(res_chg.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertTrue(user.check_password("NewPassword456!"))
