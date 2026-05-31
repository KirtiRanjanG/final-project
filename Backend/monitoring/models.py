from django.db import models

from exams.models import TestAttempt


class TabSwitchViolation(models.Model):
    attempt = models.ForeignKey(TestAttempt, on_delete=models.CASCADE, related_name="tab_violations")
    detected_at = models.DateTimeField(auto_now_add=True)
    total_count = models.PositiveIntegerField(default=1)


class FacePresenceLog(models.Model):
    attempt = models.ForeignKey(TestAttempt, on_delete=models.CASCADE, related_name="face_logs")
    is_face_present = models.BooleanField(default=True)
    absence_streak_seconds = models.PositiveIntegerField(default=0)
    recorded_at = models.DateTimeField(auto_now_add=True)

