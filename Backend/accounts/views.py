from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import CustomUser
from .serializers import RegisterSerializer, UserProfileSerializer, UpdateProfileSerializer
from academics.models import University, College, Department
from academics.serializers import UniversitySerializer, CollegeSerializer, DepartmentSerializer
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser


# ── Admin: University/College/Department management ───────────────────────────
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from academics.models import University, College, Department




class RegisterView(generics.CreateAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Registration successful',
            'user': UserProfileSerializer(user).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        user = authenticate(username=username, password=password)
        if user:
            refresh = RefreshToken.for_user(user)
            return Response({
                'message': 'Login successful',
                'user': UserProfileSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                }
            })
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class AcademicDataView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        universities = University.objects.prefetch_related('colleges__departments').all()
        return Response({
            'universities': UniversitySerializer(universities, many=True).data
        })



from .otp_utils import generate_otp, send_otp_email, store_otp, verify_otp, store_reset_token, verify_reset_token


class SendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        if not email:
            return Response({'error': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if user exists with this email
        try:
            user = CustomUser.objects.get(email__iexact=email)
        except CustomUser.DoesNotExist:
            # Don't reveal if email exists — security best practice
            return Response({'message': 'If this email is registered, you will receive an OTP.'})

        otp = generate_otp()
        store_otp(email, otp)

        try:
            send_otp_email(email, otp)
        except Exception as e:
            return Response({'error': 'Failed to send email. Please try again.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({'message': 'OTP sent successfully.'})


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        otp = request.data.get('otp', '').strip()

        if not email or not otp:
            return Response({'error': 'Email and OTP are required.'}, status=status.HTTP_400_BAD_REQUEST)

        if verify_otp(email, otp):
            # OTP correct — issue a short-lived reset token
            token = store_reset_token(email)
            return Response({'message': 'OTP verified.', 'reset_token': token})

        return Response({'error': 'Invalid or expired OTP.'}, status=status.HTTP_400_BAD_REQUEST)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        token = request.data.get('reset_token', '').strip()
        new_password = request.data.get('new_password', '')
        confirm_password = request.data.get('confirm_password', '')

        if not all([email, token, new_password, confirm_password]):
            return Response({'error': 'All fields are required.'}, status=status.HTTP_400_BAD_REQUEST)

        if new_password != confirm_password:
            return Response({'error': 'Passwords do not match.'}, status=status.HTTP_400_BAD_REQUEST)

        if len(new_password) < 8:
            return Response({'error': 'Password must be at least 8 characters.'}, status=status.HTTP_400_BAD_REQUEST)

        if not verify_reset_token(email, token):
            return Response({'error': 'Invalid or expired reset session. Please start over.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = CustomUser.objects.get(email__iexact=email)
            user.set_password(new_password)
            user.save()
            # Clear reset token
            from django.core.cache import cache
            cache.delete(f'reset_token_{email}')
            return Response({'message': 'Password reset successful.'})
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)



class UpdateProfileView(generics.UpdateAPIView):
    serializer_class = UpdateProfileSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', True)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            'message': 'Profile updated successfully.',
            'user': UserProfileSerializer(user).data
        })





def is_admin(user):
    return user.role == 'admin' or user.is_superuser


class UniversityListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        universities = University.objects.all().order_by('name')
        data = [{
            'id':   u.id,
            'name': u.name,
            'college_count': u.colleges.count(),
        } for u in universities]
        return Response({'universities': data})

    def post(self, request):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)
        name = request.data.get('name', '').strip()
        if not name:
            return Response({'error': 'Name is required.'}, status=400)
        if University.objects.filter(name__iexact=name).exists():
            return Response({'error': 'University already exists.'}, status=400)
        u = University.objects.create(name=name)
        return Response({'message': 'University created.', 'id': u.id, 'name': u.name}, status=201)

    def delete(self, request, pk):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)
        u = get_object_or_404(University, id=pk)
        u.delete()
        return Response({'message': 'University deleted.'})


class CollegeListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        university_id = request.query_params.get('university_id')
        colleges = College.objects.all().order_by('name')
        if university_id:
            colleges = colleges.filter(university_id=university_id)
        data = [{
            'id':            c.id,
            'name':          c.name,
            'university_id': c.university_id,
            'university':    c.university.name,
            'dept_count':    c.departments.count(),
        } for c in colleges]
        return Response({'colleges': data})

    def post(self, request):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)
        name          = request.data.get('name', '').strip()
        university_id = request.data.get('university_id')
        if not name or not university_id:
            return Response({'error': 'Name and university_id are required.'}, status=400)
        university = get_object_or_404(University, id=university_id)
        if College.objects.filter(name__iexact=name, university=university).exists():
            return Response({'error': 'College already exists in this university.'}, status=400)
        c = College.objects.create(name=name, university=university)
        return Response({
            'message': 'College created.',
            'id': c.id, 'name': c.name,
            'university': university.name,
        }, status=201)

    def delete(self, request, pk):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)
        c = get_object_or_404(College, id=pk)
        c.delete()
        return Response({'message': 'College deleted.'})


class DepartmentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        college_id = request.query_params.get('college_id')
        depts = Department.objects.all().order_by('name')
        if college_id:
            depts = depts.filter(college_id=college_id)
        data = [{
            'id':         d.id,
            'name':       d.name,
            'college_id': d.college_id,
            'college':    d.college.name,
            'university': d.college.university.name,
        } for d in depts]
        return Response({'departments': data})

    def post(self, request):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)
        name       = request.data.get('name', '').strip()
        college_id = request.data.get('college_id')
        if not name or not college_id:
            return Response({'error': 'Name and college_id are required.'}, status=400)
        college = get_object_or_404(College, id=college_id)
        if Department.objects.filter(name__iexact=name, college=college).exists():
            return Response({'error': 'Department already exists in this college.'}, status=400)
        d = Department.objects.create(name=name, college=college)
        return Response({
            'message': 'Department created.',
            'id': d.id, 'name': d.name,
            'college': college.name,
        }, status=201)

    def delete(self, request, pk):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)
        d = get_object_or_404(Department, id=pk)
        d.delete()
        return Response({'message': 'Department deleted.'})


class AdminStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)

        from django.contrib.auth import get_user_model
        from exams.models import Test, TestAttempt
        User = get_user_model()

        total_users    = User.objects.count()
        total_teachers = User.objects.filter(role='teacher').count()
        total_students = User.objects.filter(role='student').count()
        total_tests    = Test.objects.count()
        published_tests = Test.objects.filter(status='published').count()
        total_attempts = TestAttempt.objects.count()
        submitted_attempts = TestAttempt.objects.filter(
            status__in=['submitted','auto_submitted']
        ).count()

        return Response({
            'universities':      University.objects.count(),
            'colleges':          College.objects.count(),
            'departments':       Department.objects.count(),
            'total_users':       total_users,
            'total_teachers':    total_teachers,
            'total_students':    total_students,
            'total_tests':       total_tests,
            'published_tests':   published_tests,
            'total_attempts':    total_attempts,
            'submitted_attempts': submitted_attempts,
        })


class AdminUsersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)

        from django.contrib.auth import get_user_model
        User = get_user_model()

        role   = request.query_params.get('role', '')
        search = request.query_params.get('search', '').strip()

        users = User.objects.all().order_by('-date_joined')
        if role:
            users = users.filter(role=role)
        if search:
            users = users.filter(
                __import__('django.db.models', fromlist=['Q']).Q(
                    username__icontains=search
                ) |
                __import__('django.db.models', fromlist=['Q']).Q(
                    first_name__icontains=search
                ) |
                __import__('django.db.models', fromlist=['Q']).Q(
                    email__icontains=search
                )
            )

        data = []
        for u in users[:100]:
            sp = getattr(u, 'student_profile', None)
            tp = getattr(u, 'teacher_profile', None)
            data.append({
                'id':         u.id,
                'username':   u.username,
                'name':       u.get_full_name(),
                'email':      u.email,
                'role':       u.role,
                'is_active':  u.is_active,
                'date_joined': u.date_joined,
                'department': (sp.department.name if sp and sp.department else
                               tp.department.name if tp and tp.department else '—'),
                'college':    (sp.college.name if sp and sp.college else
                               tp.college.name if tp and tp.college else '—'),
            })

        return Response({'users': data, 'total': users.count()})

    def patch(self, request, pk):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)
        from django.contrib.auth import get_user_model
        User = get_user_model()
        user = get_object_or_404(User, id=pk)
        is_active = request.data.get('is_active')
        if is_active is not None:
            user.is_active = bool(is_active)
            user.save()
        return Response({'message': 'User updated.', 'is_active': user.is_active})

    def delete(self, request, pk):
        if not is_admin(request.user):
            return Response({'error': 'Admins only.'}, status=403)
        from django.contrib.auth import get_user_model
        User = get_user_model()
        user = get_object_or_404(User, id=pk)
        user.delete()
        return Response({'message': 'User deleted.'})