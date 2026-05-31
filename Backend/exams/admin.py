from django.contrib import admin
from .models import Test, Question


@admin.register(Test)
class TestAdmin(admin.ModelAdmin):
    list_display  = ['title', 'get_teacher', 'get_status', 'get_difficulty', 'get_semester', 'get_session', 'created_at']
    list_filter   = ['difficulty']
    search_fields = ['title', 'teacher__username', 'teacher__first_name']

    def get_teacher(self, obj):
        return obj.teacher.get_full_name()
    get_teacher.short_description = 'Teacher'

    def get_status(self, obj):
        return obj.status
    get_status.short_description = 'Status'

    def get_difficulty(self, obj):
        return obj.difficulty
    get_difficulty.short_description = 'Difficulty'

    def get_semester(self, obj):
        return obj.semester
    get_semester.short_description = 'Semester'

    def get_session(self, obj):
        return obj.session
    get_session.short_description = 'Session'


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display  = ['get_test', 'get_order', 'get_question_text', 'get_correct_option']
    search_fields = ['test__title']

    def get_test(self, obj):
        return obj.test.title
    get_test.short_description = 'Test'

    def get_order(self, obj):
        return obj.order
    get_order.short_description = 'Order'

    def get_question_text(self, obj):
        return obj.question_text[:80]
    get_question_text.short_description = 'Question'

    def get_correct_option(self, obj):
        return obj.correct_option
    get_correct_option.short_description = 'Correct'