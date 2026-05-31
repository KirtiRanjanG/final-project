from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, TeacherProfile, StudentProfile

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'role', 'is_active']
    list_filter = ['role']
    fieldsets = UserAdmin.fieldsets + (
        ('Role', {'fields': ('role', 'profile_picture')}),
    )

admin.register(TeacherProfile)(admin.ModelAdmin)
admin.register(StudentProfile)(admin.ModelAdmin)