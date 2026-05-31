from django.contrib import admin

from .models import FacePresenceLog, TabSwitchViolation

admin.site.register(TabSwitchViolation)
admin.site.register(FacePresenceLog)

