import random
import string
from django.core.cache import cache
from django.core.mail import send_mail
from django.conf import settings


def generate_otp():
    return ''.join(random.choices(string.digits, k=6))


def send_otp_email(email, otp):
    subject = 'Your OTP - AI-CBT Platform'
    message = f'''
Hello,
nuguru
Your OTP for password reset is:

{otp}

This OTP is valid for 10 minutes. Do not share with  it with anyone.

If you did not request this, please ignore this email.

— AI-CBT Platform Team
    '''
    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [email],
        fail_silently=False,
    )


def store_otp(email, otp):
    # Store OTP in cache for 10 minutes
    cache_key = f'otp_{email}'
    cache.set(cache_key, otp, timeout=600)


def verify_otp(email, otp):
    cache_key = f'otp_{email}'
    stored_otp = cache.get(cache_key)
    if stored_otp and stored_otp == otp:
        cache.delete(cache_key)  # OTP used, remove it
        return True
    return False


def store_reset_token(email):
    # After OTP verified, store a token allowing password reset for 5 mins
    token = ''.join(random.choices(string.ascii_letters + string.digits, k=32))
    cache.set(f'reset_token_{email}', token, timeout=300)
    return token


def verify_reset_token(email, token):
    stored = cache.get(f'reset_token_{email}')
    return stored == token