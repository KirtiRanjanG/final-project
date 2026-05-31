from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import CustomUser, TeacherProfile, StudentProfile
from academics.models import University, College, Department


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=['teacher', 'student'])

    # Teacher specific
    teacher_id = serializers.CharField(required=False, allow_blank=True)
    teacher_role = serializers.ChoiceField(
        choices=[
            'Professor', 'Associate Professor', 'Assistant Professor',
            'Lecturer', 'Lab Instructor', 'HOD', 'Dean',
        ],
        required=False,
        allow_blank=True
    )

    # Student specific
    roll_number = serializers.CharField(required=False, allow_blank=True)

    # Academic structure — sent as IDs, stored as FK relations
    university_id = serializers.IntegerField(required=False, allow_null=True)
    college_id = serializers.IntegerField(required=False, allow_null=True)
    department_id = serializers.IntegerField(required=False, allow_null=True)

    class Meta:
        model = CustomUser
        fields = [
            'username', 'email', 'first_name', 'last_name',
            'password', 'password2', 'role',
            'teacher_id', 'teacher_role',
            'roll_number',
            'university_id', 'college_id', 'department_id',
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Passwords do not match."})

        if attrs['role'] == 'teacher':
            if not attrs.get('teacher_id'):
                raise serializers.ValidationError({"teacher_id": "Teacher ID is required."})
            if not attrs.get('teacher_role'):
                raise serializers.ValidationError({"teacher_role": "Please select your designation."})

        if attrs['role'] == 'student' and not attrs.get('roll_number'):
            raise serializers.ValidationError({"roll_number": "Roll number is required."})

        return attrs

    def create(self, validated_data):
        role = validated_data.pop('role')
        teacher_id = validated_data.pop('teacher_id', None)
        teacher_role = validated_data.pop('teacher_role', None)
        roll_number = validated_data.pop('roll_number', None)
        university_id = validated_data.pop('university_id', None)
        college_id = validated_data.pop('college_id', None)
        department_id = validated_data.pop('department_id', None)
        validated_data.pop('password2')

        user = CustomUser.objects.create_user(**validated_data, role=role)

        university = University.objects.filter(id=university_id).first()
        college = College.objects.filter(id=college_id).first()
        department = Department.objects.filter(id=department_id).first()

        if role == 'teacher':
            TeacherProfile.objects.create(
                user=user,
                teacher_id=teacher_id,
                teacher_role=teacher_role,
                university=university,
                college=college,
                department=department,
            )
        elif role == 'student':
            StudentProfile.objects.create(
                user=user,
                roll_number=roll_number,
                university=university,
                college=college,
                department=department,
            )
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    teacher_profile = serializers.SerializerMethodField()
    student_profile = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'profile_picture', 'teacher_profile', 'student_profile',
        ]

    def get_teacher_profile(self, obj):
        if obj.role == 'teacher' and hasattr(obj, 'teacher_profile'):
            p = obj.teacher_profile
            return {
                'teacher_id': p.teacher_id,
                'teacher_role': p.teacher_role,
                # Names returned here — not IDs
                'department': p.department.name if p.department else None,
                'department_id': p.department.id if p.department else None,
                'college': p.college.name if p.college else None,
                'college_id': p.college.id if p.college else None,
                'university': p.university.name if p.university else None,
                'university_id': p.university.id if p.university else None,
            }
        return None

    def get_student_profile(self, obj):
        if obj.role == 'student' and hasattr(obj, 'student_profile'):
            p = obj.student_profile
            
            # Build semester display manually — most reliable approach
            semester_map = { 
                '1': '1st Semester', '2': '2nd Semester',
                '3': '3rd Semester', '4': '4th Semester',
                '5': '5th Semester', '6': '6th Semester',
                '7': '7th Semester', '8': '8th Semester',
            }
            
            return {
                'roll_number':      p.roll_number,
                'session':          p.session,
                'semester':         p.semester,
                'semester_display': semester_map.get(p.semester, None),
                'department':       p.department.name if p.department else None,
                'department_id':    p.department.id   if p.department else None,
                'college':          p.college.name    if p.college    else None,
                'college_id':       p.college.id      if p.college    else None,
                'university':       p.university.name if p.university else None,
                'university_id':    p.university.id   if p.university else None,
            }
        return None

class UpdateProfileSerializer(serializers.ModelSerializer):
    first_name      = serializers.CharField(required=False)
    last_name       = serializers.CharField(required=False)
    email           = serializers.EmailField(required=False)
    profile_picture = serializers.ImageField(required=False, allow_null=True)

    # Teacher fields
    teacher_id   = serializers.CharField(required=False, allow_blank=True)
    teacher_role = serializers.ChoiceField(
        choices=['Professor','Associate Professor','Assistant Professor',
                 'Lecturer','Lab Instructor','HOD','Dean'],
        required=False, allow_blank=True
    )

    # Student fields
    roll_number = serializers.CharField(required=False, allow_blank=True)
    session     = serializers.CharField(required=False, allow_blank=True)
    semester    = serializers.ChoiceField(
        choices=['1','2','3','4','5','6','7','8'],
        required=False, allow_blank=True
    )

    # Academic
    university_id = serializers.IntegerField(required=False, allow_null=True)
    college_id    = serializers.IntegerField(required=False, allow_null=True)
    department_id = serializers.IntegerField(required=False, allow_null=True)

    class Meta:
        model  = CustomUser
        fields = [
            'first_name', 'last_name', 'email', 'profile_picture',
            'teacher_id', 'teacher_role',
            'roll_number', 'session', 'semester',
            'university_id', 'college_id', 'department_id',
        ]

    def update(self, instance, validated_data):
        teacher_id    = validated_data.pop('teacher_id',    None)
        teacher_role  = validated_data.pop('teacher_role',  None)
        roll_number   = validated_data.pop('roll_number',   None)
        session       = validated_data.pop('session',       None)
        semester      = validated_data.pop('semester',      None)
        university_id = validated_data.pop('university_id', None)
        college_id    = validated_data.pop('college_id',    None)
        department_id = validated_data.pop('department_id', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        university = University.objects.filter(id=university_id).first() if university_id else None
        college    = College.objects.filter(id=college_id).first()       if college_id    else None
        department = Department.objects.filter(id=department_id).first() if department_id else None

        if instance.role == 'teacher' and hasattr(instance, 'teacher_profile'):
            p = instance.teacher_profile
            if teacher_id   is not None: p.teacher_id   = teacher_id
            if teacher_role is not None: p.teacher_role = teacher_role
            if university   is not None: p.university   = university
            if college      is not None: p.college      = college
            if department   is not None: p.department   = department
            p.save()

        if instance.role == 'student' and hasattr(instance, 'student_profile'):
            p = instance.student_profile
            if roll_number is not None: p.roll_number = roll_number
            if session     is not None: p.session     = session
            if semester    is not None: p.semester    = semester
            if university  is not None: p.university  = university
            if college     is not None: p.college     = college
            if department  is not None: p.department  = department
            p.save()

        return instance