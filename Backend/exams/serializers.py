from rest_framework import serializers
from .models import Test, Question
from .models import Test, Question, TestAttempt, QuestionResponse


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Question
        fields = [
            'id', 'question_text', 'option_a', 'option_b',
            'option_c', 'option_d', 'correct_option',
            'explanation', 'marks', 'order',
        ]


class TestSerializer(serializers.ModelSerializer):
    questions        = QuestionSerializer(many=True, read_only=True)
    teacher_name     = serializers.SerializerMethodField()
    question_count   = serializers.SerializerMethodField()
    department_name  = serializers.SerializerMethodField()
    college_name     = serializers.SerializerMethodField()
    university_name  = serializers.SerializerMethodField()

    class Meta:
        model  = Test
        fields = [
            'id', 'title', 'description', 'status', 'difficulty',
            'duration_minutes', 'total_marks', 'num_questions',
            'semester', 'session', 'scheduled_at',
            'created_at', 'updated_at',
            'department_name', 'college_name', 'university_name',
            'teacher_name', 'question_count', 'questions',
        ]

    def get_teacher_name(self, obj):
        return obj.teacher.get_full_name()

    def get_question_count(self, obj):
        return obj.questions.count()

    def get_department_name(self, obj):
        return obj.department.name if obj.department else None

    def get_college_name(self, obj):
        return obj.college.name if obj.college else None

    def get_university_name(self, obj):
        return obj.university.name if obj.university else None


class TestListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views — no questions."""
    question_count  = serializers.SerializerMethodField()
    department_name = serializers.SerializerMethodField()

    class Meta:
        model  = Test
        fields = [
            'id', 'title', 'status', 'difficulty',
            'duration_minutes', 'num_questions', 'question_count',
            'semester', 'session', 'created_at',
            'department_name',
        ]

    def get_question_count(self, obj):
        return obj.questions.count()

    def get_department_name(self, obj):
        return obj.department.name if obj.department else None




class QuestionResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model  = QuestionResponse
        fields = ['id', 'question', 'selected_option', 'status', 'is_correct', 'time_spent']


class TestAttemptSerializer(serializers.ModelSerializer):
    responses = QuestionResponseSerializer(many=True, read_only=True)

    class Meta:
        model  = TestAttempt
        fields = [
            'id', 'test', 'status', 'started_at',
            'submitted_at', 'tab_switches', 'score',
            'total_marks', 'responses',
        ]


class StudentTestSerializer(serializers.ModelSerializer):
    """Test serializer for students — hides correct answers."""
    questions       = serializers.SerializerMethodField()
    question_count  = serializers.SerializerMethodField()
    department_name = serializers.SerializerMethodField()
    teacher_name    = serializers.SerializerMethodField()

    class Meta:
        model  = Test
        fields = [
            'id', 'title', 'description', 'duration_minutes',
            'total_marks', 'difficulty', 'semester', 'session',
            'department_name', 'teacher_name',
            'question_count', 'questions',
        ]

    def get_questions(self, obj):
        # Never send correct_option to student during test
        return [{
            'id':           q.id,
            'order':        q.order,
            'question_text': q.question_text,
            'option_a':     q.option_a,
            'option_b':     q.option_b,
            'option_c':     q.option_c,
            'option_d':     q.option_d,
            'marks':        q.marks,
        } for q in obj.questions.all()]

    def get_question_count(self, obj):
        return obj.questions.count()

    def get_department_name(self, obj):
        return obj.department.name if obj.department else None

    def get_teacher_name(self, obj):
        return obj.teacher.get_full_name()