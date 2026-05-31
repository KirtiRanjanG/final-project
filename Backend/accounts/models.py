from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    ROLE_CHOICES = [
        ('admin',   'Admin'),
        ('teacher', 'Teacher'),
        ('student', 'Student'),
    ]
    role            = models.CharField(max_length=10, choices=ROLE_CHOICES, default='student')
    profile_picture = models.ImageField(upload_to='profiles/', null=True, blank=True)

    def __str__(self):
        return f"{self.username} ({self.role})"


class TeacherProfile(models.Model):
    TEACHER_ROLE_CHOICES = [
        ('Professor',           'Professor'),
        ('Associate Professor', 'Associate Professor'),
        ('Assistant Professor', 'Assistant Professor'),
        ('Lecturer',            'Lecturer'),
        ('Lab Instructor',      'Lab Instructor'),
        ('HOD',                 'HOD'),
        ('Dean',                'Dean'),
    ]
    user         = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='teacher_profile')
    teacher_id   = models.CharField(max_length=50, unique=True)
    teacher_role = models.CharField(max_length=50, choices=TEACHER_ROLE_CHOICES, default='Lecturer')
    department   = models.ForeignKey('academics.Department', on_delete=models.SET_NULL, null=True, blank=True)
    college      = models.ForeignKey('academics.College',    on_delete=models.SET_NULL, null=True, blank=True)
    university   = models.ForeignKey('academics.University', on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.teacher_role}: {self.user.get_full_name()}"


class StudentProfile(models.Model):
    SEMESTER_CHOICES = [
        ('1', '1st Semester'),
        ('2', '2nd Semester'),
        ('3', '3rd Semester'),
        ('4', '4th Semester'),
        ('5', '5th Semester'),
        ('6', '6th Semester'),
        ('7', '7th Semester'),
        ('8', '8th Semester'),
    ]

    user        = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='student_profile')
    roll_number = models.CharField(max_length=50, unique=True)
    department  = models.ForeignKey('academics.Department', on_delete=models.SET_NULL, null=True, blank=True)
    college     = models.ForeignKey('academics.College',    on_delete=models.SET_NULL, null=True, blank=True)
    university  = models.ForeignKey('academics.University', on_delete=models.SET_NULL, null=True, blank=True)
    # New fields
    session     = models.CharField(max_length=20,  blank=True, default='')  # e.g. 2021-2024
    semester    = models.CharField(max_length=2, choices=SEMESTER_CHOICES, blank=True, default='')

    def __str__(self):
        return f"Student: {self.user.get_full_name()} ({self.roll_number})"