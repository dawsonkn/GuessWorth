"""Image URL hygiene for item images.

Only https URLs from hosts you have permission to use are accepted. Add the hosts you
license images from (or your own CDN / storage bucket) to ALLOWED_IMAGE_HOSTS.
"""
from urllib.parse import urlparse

ALLOWED_IMAGE_HOSTS: set[str] = {
    "upload.wikimedia.org",  # Wikimedia Commons: check each file's license and credit the author
    "images.unsplash.com",   # Unsplash license: attribution appreciated
    # "cdn.yourdomain.com",
}


def is_allowed_image_url(url: str | None) -> bool:
    if not url:
        return False
    parsed = urlparse(url)
    return parsed.scheme == "https" and (parsed.hostname or "") in ALLOWED_IMAGE_HOSTS


def clean_image_url(url: str | None) -> str | None:
    return url if is_allowed_image_url(url) else None
