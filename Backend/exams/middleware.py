from datetime import timedelta


class AutoScheduleMiddleware:
    _last_check = None

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        from django.utils import timezone
        from .tasks import auto_publish_scheduled_tests, auto_complete_expired_tests

        now = timezone.now()
        if (
            AutoScheduleMiddleware._last_check is None or
            now - AutoScheduleMiddleware._last_check > timedelta(seconds=30)
        ):
            try:
                auto_publish_scheduled_tests()
                auto_complete_expired_tests()
                AutoScheduleMiddleware._last_check = now
            except Exception:
                pass

        return self.get_response(request)