import logging
import os

import cloudinary.uploader
from PIL import Image, UnidentifiedImageError
from rest_framework.exceptions import ValidationError

logger = logging.getLogger(__name__)

ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


def validate_uploaded_image(uploaded_file):
    """Validate file size, content type, and actual Pillow image integrity."""
    if not uploaded_file:
        raise ValidationError({"image": "An image file is required."})

    if uploaded_file.size > MAX_UPLOAD_SIZE_BYTES:
        raise ValidationError({"image": "Image size must not exceed 5 MB."})

    content_type = getattr(uploaded_file, "content_type", "")
    if content_type and content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise ValidationError(
            {"image": "Unsupported image type. Allowed: JPG, JPEG, PNG, WEBP."}
        )

    try:
        uploaded_file.seek(0)
        with Image.open(uploaded_file) as img:
            img.verify()
            if img.format not in ALLOWED_IMAGE_FORMATS:
                raise ValidationError(
                    {"image": "Unsupported image format. Allowed: JPG, JPEG, PNG, WEBP."}
                )
        uploaded_file.seek(0)
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise ValidationError({"image": "Invalid or corrupted image file."}) from exc


def upload_image_to_cloudinary(uploaded_file, folder="lumina/posts"):
    """Validate and upload an image to Cloudinary, returning (secure_url, public_id)."""
    validate_uploaded_image(uploaded_file)

    if not os.environ.get("CLOUDINARY_CLOUD_NAME") or not os.environ.get("CLOUDINARY_API_KEY"):
        raise ValidationError(
            {"image": "Cloudinary is not configured on the server."}
        )

    try:
        result = cloudinary.uploader.upload(
            uploaded_file,
            folder=folder,
            resource_type="image",
            allowed_formats=["jpg", "jpeg", "png", "webp"],
        )
        return result["secure_url"], result["public_id"]
    except Exception as exc:
        logger.exception("Cloudinary upload failed", exc_info=exc)
        raise ValidationError({"image": "Failed to upload image. Please try again."}) from exc


def delete_cloudinary_image(public_id):
    """Best-effort deletion of a Cloudinary asset by public_id."""
    if not public_id:
        return
    try:
        cloudinary.uploader.destroy(public_id, resource_type="image")
    except Exception as exc:
        logger.warning("Failed to delete Cloudinary asset %s: %s", public_id, exc)
