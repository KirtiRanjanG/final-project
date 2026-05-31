from django.conf import settings


def should_auto_submit_for_face_absence(absence_seconds):
    return absence_seconds >= settings.FACE_ABSENCE_AUTO_SUBMIT_SECONDS

