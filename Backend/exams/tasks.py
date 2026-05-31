from django.utils import timezone
from datetime import timedelta


def auto_publish_scheduled_tests():
    """Publish tests whose scheduled_at has arrived."""
    from .models import Test
    now = timezone.now()
    published = 0
    for test in Test.objects.filter(status='scheduled', scheduled_at__lte=now):
        test.status = 'published'
        test.save()
        published += 1
    return published


def auto_complete_expired_tests():
    """
    Move published tests to 'completed' when
    scheduled_at + duration_minutes has passed.
    Also auto-submit any started attempts for expired tests.
    """
    from .models import Test, TestAttempt
    now = timezone.now()
    completed = 0

    for test in Test.objects.filter(status='published'):
        if not test.scheduled_at:
            continue
        expires = test.scheduled_at + timedelta(minutes=test.duration_minutes)
        if now >= expires:
            # Auto-submit any started attempts
            for attempt in test.attempts.filter(status='started'):
                _submit_attempt(attempt, auto=True)
            # Move test to completed
            test.status = 'completed'
            test.save()
            completed += 1

    return completed


def _submit_attempt(attempt, auto=False):
    """Score and submit an attempt."""
    score = 0
    for response in attempt.responses.all():
        if response.selected_option == response.question.correct_option:
            response.is_correct = True
            score += response.question.marks
        else:
            response.is_correct = False
        response.save()
    attempt.status       = 'auto_submitted'
    attempt.submitted_at = timezone.now()
    attempt.score        = score
    attempt.save()