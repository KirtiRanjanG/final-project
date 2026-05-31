from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

CustomUser = get_user_model()


class Test(models.Model):
    STATUS_CHOICES = [
        ('draft',     'Draft'),
        ('scheduled', 'Scheduled'),
        ('published', 'Published'),
        ('completed', 'Completed'),
    ]
    DIFFICULTY_CHOICES = [
        ('easy',   'Easy'),
        ('medium', 'Medium'),
        ('hard',   'Hard'),
        ('mixed',  'Mixed'),
    ]

    teacher          = models.ForeignKey(
                          CustomUser, on_delete=models.CASCADE, related_name='tests'
                       )
    title            = models.CharField(max_length=300)
    description      = models.TextField(blank=True, default='')
    pdf_file         = models.FileField(upload_to='pdfs/', null=True, blank=True)
    extracted_text   = models.TextField(blank=True, default='')

    university       = models.ForeignKey('academics.University', on_delete=models.SET_NULL, null=True, blank=True)
    college          = models.ForeignKey('academics.College',    on_delete=models.SET_NULL, null=True, blank=True)
    department       = models.ForeignKey('academics.Department', on_delete=models.SET_NULL, null=True, blank=True)
    session          = models.CharField(max_length=20, blank=True, default='')
    semester         = models.CharField(max_length=2,  blank=True, default='')

    duration_minutes = models.PositiveIntegerField(default=30)
    total_marks      = models.PositiveIntegerField(default=0)
    difficulty       = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES, default='mixed')
    num_questions    = models.PositiveIntegerField(default=10)

    status           = models.CharField(max_length=10, choices=STATUS_CHOICES, default='draft')
    scheduled_at     = models.DateTimeField(null=True, blank=True)
    # No separate expires_at — auto calculated from scheduled_at + duration_minutes

    created_at       = models.DateTimeField(auto_now_add=True)
    updated_at       = models.DateTimeField(auto_now=True)

    def expires_at(self):
        """Test expires exactly when duration ends after scheduled_at."""
        if self.scheduled_at:
            from datetime import timedelta
            return self.scheduled_at + timedelta(minutes=self.duration_minutes)
        return None

    def is_live(self):
        now = timezone.now()
        exp = self.expires_at()
        return (
            self.status == 'published' and
            exp is not None and
            now < exp
        )

    def is_expired(self):
        now = timezone.now()
        exp = self.expires_at()
        return exp is not None and now >= exp

    def __str__(self):
        return f"{self.title} — {self.teacher.get_full_name()}"

    class Meta:
        ordering = ['-created_at']


class Question(models.Model):
    test           = models.ForeignKey(Test, on_delete=models.CASCADE, related_name='questions')
    question_text  = models.TextField()
    option_a       = models.TextField()
    option_b       = models.TextField()
    option_c       = models.TextField()
    option_d       = models.TextField()
    correct_option = models.CharField(max_length=1)
    explanation    = models.TextField(blank=True, default='')
    marks          = models.PositiveIntegerField(default=1)
    order          = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"Q{self.order}: {self.question_text[:60]}"


class TestAttempt(models.Model):
    STATUS_CHOICES = [
        ('started',        'Started'),
        ('submitted',      'Submitted'),
        ('auto_submitted', 'Auto Submitted'),
    ]

    student        = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='attempts')
    test           = models.ForeignKey(Test,       on_delete=models.CASCADE, related_name='attempts')
    status         = models.CharField(max_length=20, choices=STATUS_CHOICES, default='started')
    started_at     = models.DateTimeField(auto_now_add=True)
    submitted_at   = models.DateTimeField(null=True, blank=True)
    tab_switches   = models.PositiveIntegerField(default=0)
    score          = models.FloatField(null=True, blank=True)
    total_marks    = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ['student', 'test']

    def __str__(self):
        return f"{self.student.username} — {self.test.title}"


class QuestionResponse(models.Model):
    STATUS_CHOICES = [
        ('not_visited',       'Not Visited'),
        ('not_answered',      'Not Answered'),
        ('answered',          'Answered'),
        ('marked_for_review', 'Marked for Review'),
        ('answered_marked',   'Answered & Marked for Review'),
    ]

    attempt         = models.ForeignKey(TestAttempt, on_delete=models.CASCADE, related_name='responses')
    question        = models.ForeignKey(Question,    on_delete=models.CASCADE)
    selected_option = models.CharField(max_length=1, blank=True, default='')
    status          = models.CharField(max_length=20, choices=STATUS_CHOICES, default='not_visited')
    is_correct      = models.BooleanField(null=True, blank=True)
    time_spent      = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ['attempt', 'question']


class Notice(models.Model):
    teacher    = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='notices')
    title      = models.CharField(max_length=300)
    body       = models.TextField()
    semester   = models.CharField(max_length=2, blank=True, default='')
    session    = models.CharField(max_length=20, blank=True, default='')
    date       = models.DateField(null=True, blank=True)
    department = models.ForeignKey('academics.Department', on_delete=models.SET_NULL, null=True, blank=True)
    college    = models.ForeignKey('academics.College',    on_delete=models.SET_NULL, null=True, blank=True)
    university = models.ForeignKey('academics.University', on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class LiveSession(models.Model):
    """Tracks active students currently taking a test."""
    attempt      = models.OneToOneField(TestAttempt, on_delete=models.CASCADE, related_name='live_session')
    last_ping    = models.DateTimeField(auto_now=True)
    is_active    = models.BooleanField(default=True)
    current_question = models.PositiveIntegerField(default=0)
    answers_given    = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.attempt.student.username} — {self.attempt.test.title}"


class TabSwitchLog(models.Model):
    attempt     = models.ForeignKey(TestAttempt, on_delete=models.CASCADE, related_name='tab_logs')
    switched_at = models.DateTimeField(auto_now_add=True)
    count       = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.attempt.student.username} switched tab {self.count} times"