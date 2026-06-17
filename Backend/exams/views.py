from django.shortcuts import get_object_or_404
from django.utils import timezone
from datetime import timedelta
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Test, Question, TestAttempt, QuestionResponse, Notice, LiveSession, TabSwitchLog
from .serializers import (
    TestSerializer, TestListSerializer, QuestionSerializer,
    TestAttemptSerializer, StudentTestSerializer,
)
from .services.ai_generator import (
    extract_text_from_pdf, extract_text_from_docx, generate_mcq_from_text,
)


def is_teacher(user): return user.role == 'teacher'
def is_student(user): return user.role == 'student'


def _serialize_test_for_teacher(t):
    return {
        'id':               t.id,
        'title':            t.title,
        'status':           t.status,
        'difficulty':       t.difficulty,
        'duration_minutes': t.duration_minutes,
        'question_count':   t.questions.count(),
        'total_marks':      t.total_marks,
        'semester':         t.semester,
        'session':          t.session,
        'scheduled_at':     t.scheduled_at,
        'expires_at':       t.expires_at(),
        'created_at':       t.created_at,
        'attempt_count':    t.attempts.count(),
        'submitted_count':  t.attempts.filter(status__in=['submitted','auto_submitted']).count(),
        'avg_score': (
            lambda scores: round(sum(scores)/len(scores), 1) if scores else None
        )(list(t.attempts.filter(
            status__in=['submitted','auto_submitted'],
            score__isnull=False
        ).values_list('score', flat=True))),
    }


# ── Upload PDF ────────────────────────────────────────────────────────────────
class UploadPDFView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes     = [MultiPartParser, FormParser]

    def post(self, request):
        if not is_teacher(request.user):
            return Response({'error': 'Only teachers can upload PDFs.'}, status=403)
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'No file uploaded.'}, status=400)
        filename = file.name.lower()
        try:
            if filename.endswith('.pdf'):
                text = extract_text_from_pdf(file)
            elif filename.endswith('.docx'):
                text = extract_text_from_docx(file)
            else:
                return Response({'error': 'Only PDF and DOCX files are supported.'}, status=400)
        except Exception as e:
            return Response({'error': f'Failed to extract text: {str(e)}'}, status=400)
        if not text or len(text.strip()) < 100:
            return Response({'error': 'Could not extract enough text. Try a different file.'}, status=400)
        return Response({
            'message':        'Text extracted successfully.',
            'extracted_text': text,
            'char_count':     len(text),
            'word_count':     len(text.split()),
        })


# ── Generate questions ────────────────────────────────────────────────────────
class GenerateQuestionsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not is_teacher(request.user):
            return Response({'error': 'Only teachers can generate questions.'}, status=403)
        extracted_text = request.data.get('extracted_text', '')
        num_questions  = request.data.get('num_questions', 10)
        difficulty     = request.data.get('difficulty', 'mixed')
        if not extracted_text:
            return Response({'error': 'No text provided.'}, status=400)
        try:
            num_questions = int(num_questions)
        except (ValueError, TypeError):
            num_questions = 10
        num_questions = max(5, min(50, num_questions))
        if difficulty not in ['easy', 'medium', 'hard', 'mixed']:
            difficulty = 'mixed'
        try:
            questions = generate_mcq_from_text(extracted_text, num_questions, difficulty)
        except Exception as e:
            return Response({'error': f'AI generation failed: {str(e)}'}, status=500)
        return Response({
            'message':   f'{len(questions)} questions generated successfully.',
            'questions': questions,
        })


# ── Create test (saves as draft) ──────────────────────────────────────────────
class CreateTestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not is_teacher(request.user):
            return Response({'error': 'Only teachers can create tests.'}, status=403)
        data = request.data
        tp   = getattr(request.user, 'teacher_profile', None)
        try:
            test = Test.objects.create(
                teacher          = request.user,
                title            = data.get('title', 'Untitled Test'),
                description      = data.get('description', ''),
                duration_minutes = int(data.get('duration_minutes', 30)),
                difficulty       = data.get('difficulty', 'mixed'),
                num_questions    = int(data.get('num_questions', 10)),
                semester         = str(data.get('semester', '')).strip(),
                session          = str(data.get('session',  '')).strip(),
                extracted_text   = data.get('extracted_text', ''),
                university       = tp.university if tp else None,
                college          = tp.college    if tp else None,
                department       = tp.department if tp else None,
                status           = 'draft',
            )
            for i, q in enumerate(data.get('questions', [])):
                Question.objects.create(
                    test           = test,
                    question_text  = q.get('question_text', ''),
                    option_a       = q.get('option_a', ''),
                    option_b       = q.get('option_b', ''),
                    option_c       = q.get('option_c', ''),
                    option_d       = q.get('option_d', ''),
                    correct_option = q.get('correct_option', 'A'),
                    explanation    = q.get('explanation', ''),
                    marks          = int(q.get('marks', 1)),
                    order          = i + 1,
                )
            test.total_marks = test.questions.count()
            test.save()
        except Exception as e:
            return Response({'error': str(e)}, status=500)
        return Response({
            'message': 'Test saved as draft.',
            'test':    TestSerializer(test).data,
        }, status=201)


# ── Schedule test ─────────────────────────────────────────────────────────────
class ScheduleTestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        test = get_object_or_404(Test, id=pk, teacher=request.user)
        if test.questions.count() < 1:
            return Response({'error': 'Add at least 1 question before scheduling.'}, status=400)
        if not test.semester or not test.session:
            return Response({'error': 'Set semester and session before scheduling.'}, status=400)

        from django.utils.dateparse import parse_datetime
        scheduled_at = request.data.get('scheduled_at')
        if not scheduled_at:
            return Response({'error': 'scheduled_at is required.'}, status=400)

        scheduled_dt = parse_datetime(scheduled_at)
        if not scheduled_dt:
            return Response({'error': 'Invalid scheduled_at format. Use ISO format.'}, status=400)

        now = timezone.now()
        # If scheduled time is now or past — publish immediately
        if scheduled_dt <= now:
            test.status       = 'published'
            test.scheduled_at = now
        else:
            test.status       = 'scheduled'
            test.scheduled_at = scheduled_dt

        # expires_at is auto-calculated: scheduled_at + duration_minutes
        test.save()

        return Response({
            'message':      f'Test scheduled. It will auto-publish at {test.scheduled_at}.',
            'status':       test.status,
            'scheduled_at': test.scheduled_at,
            'expires_at':   test.expires_at(),
        })


# ── Teacher test list ─────────────────────────────────────────────────────────
class TeacherTestListView(generics.ListAPIView):
    serializer_class   = TestListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Test.objects.filter(teacher=self.request.user)


# ── Tests by status (for teacher dashboard) ───────────────────────────────────
class TestsByStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_teacher(request.user):
            return Response({'error': 'Teachers only.'}, status=403)

        now   = timezone.now()
        tests = Test.objects.filter(teacher=request.user)

        # Run auto-complete inline
        for test in tests.filter(status='published'):
            if test.is_expired():
                for attempt in test.attempts.filter(status='started'):
                    from .tasks import _submit_attempt
                    _submit_attempt(attempt, auto=True)
                test.status = 'completed'
                test.save()

        # Re-fetch after updates
        tests = Test.objects.filter(teacher=request.user)

        return Response({
            'draft':     [_serialize_test_for_teacher(t) for t in tests.filter(status='draft')],
            'scheduled': [_serialize_test_for_teacher(t) for t in tests.filter(status='scheduled')],
            'published': [_serialize_test_for_teacher(t) for t in tests.filter(status='published')],
            'completed': [_serialize_test_for_teacher(t) for t in tests.filter(status='completed')],
        })


# ── Test detail ───────────────────────────────────────────────────────────────
class TestDetailView(generics.RetrieveAPIView):
    serializer_class   = TestSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return get_object_or_404(Test, id=self.kwargs['pk'], teacher=self.request.user)


# ── Get draft test for editing ────────────────────────────────────────────────
class GetDraftTestView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        test = get_object_or_404(Test, id=pk, teacher=request.user)
        return Response({
            'test':      TestSerializer(test).data,
            'questions': QuestionSerializer(test.questions.all(), many=True).data,
        })


# ── Update draft test ─────────────────────────────────────────────────────────
class UpdateDraftTestView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        test = get_object_or_404(Test, id=pk, teacher=request.user)
        if test.status not in ['draft', 'scheduled']:
            return Response({'error': 'Only draft or scheduled tests can be edited.'}, status=400)

        data = request.data
        test.title            = data.get('title',            test.title)
        test.description      = data.get('description',      test.description)
        test.duration_minutes = int(data.get('duration_minutes', test.duration_minutes))
        test.difficulty       = data.get('difficulty',       test.difficulty)
        test.semester         = str(data.get('semester',     test.semester)).strip()
        test.session          = str(data.get('session',      test.session)).strip()
        test.save()

        questions_data = data.get('questions')
        if questions_data is not None:
            test.questions.all().delete()
            for i, q in enumerate(questions_data):
                Question.objects.create(
                    test           = test,
                    question_text  = q.get('question_text', ''),
                    option_a       = q.get('option_a', ''),
                    option_b       = q.get('option_b', ''),
                    option_c       = q.get('option_c', ''),
                    option_d       = q.get('option_d', ''),
                    correct_option = q.get('correct_option', 'A'),
                    explanation    = q.get('explanation', ''),
                    marks          = int(q.get('marks', 1)),
                    order          = i + 1,
                )
            test.total_marks = test.questions.count()
            test.save()

        return Response({
            'message': 'Test updated successfully.',
            'test':    TestSerializer(test).data,
        })


# ── Update single question ────────────────────────────────────────────────────
class UpdateQuestionView(generics.UpdateAPIView):
    serializer_class   = QuestionSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        question = get_object_or_404(Question, id=self.kwargs['pk'])
        if question.test.teacher != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        return question


# ── Delete single question ────────────────────────────────────────────────────
class DeleteQuestionView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated]

    def get_object(self):
        question = get_object_or_404(Question, id=self.kwargs['pk'])
        if question.test.teacher != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        return question


# ── Delete test ───────────────────────────────────────────────────────────────
class DeleteTestView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return get_object_or_404(Test, id=self.kwargs['pk'], teacher=self.request.user)


# ── Teacher test history ──────────────────────────────────────────────────────
class TeacherTestHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_teacher(request.user):
            return Response({'error': 'Teachers only.'}, status=403)
        tests    = Test.objects.filter(teacher=request.user)
        semester = request.query_params.get('semester')
        session  = request.query_params.get('session')
        status   = request.query_params.get('status')
        if semester: tests = tests.filter(semester=semester)
        if session:  tests = tests.filter(session__iexact=session)
        if status:   tests = tests.filter(status=status)
        return Response({'tests': [_serialize_test_for_teacher(t) for t in tests]})


# ── Student result by roll number ─────────────────────────────────────────────
class StudentResultByRollView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_teacher(request.user):
            return Response({'error': 'Teachers only.'}, status=403)
        roll_number = request.query_params.get('roll_number', '').strip()
        if not roll_number:
            return Response({'error': 'roll_number is required.'}, status=400)
        from accounts.models import StudentProfile
        try:
            sp      = StudentProfile.objects.get(roll_number__iexact=roll_number)
            student = sp.user
        except StudentProfile.DoesNotExist:
            return Response({'error': f'No student found with roll number: {roll_number}'}, status=404)

        teacher_tests = Test.objects.filter(
            teacher    = request.user,
            department = sp.department,
            college    = sp.college,
            university = sp.university,
        )
        results = []
        for test in teacher_tests:
            attempt = TestAttempt.objects.filter(student=student, test=test).first()
            if attempt and attempt.status in ['submitted','auto_submitted']:
                percentage = round((attempt.score/attempt.total_marks*100), 1) if attempt.total_marks > 0 else 0
                results.append({
                    'test_id':      test.id,
                    'test_title':   test.title,
                    'semester':     test.semester,
                    'session':      test.session,
                    'status':       'attempted',
                    'score':        attempt.score,
                    'total_marks':  attempt.total_marks,
                    'percentage':   percentage,
                    'tab_switches': attempt.tab_switches,
                    'submitted_at': attempt.submitted_at,
                    'attempt_id':   attempt.id,
                    'grade': (
                        'A+' if percentage >= 90 else 'A'  if percentage >= 80 else
                        'B+' if percentage >= 70 else 'B'  if percentage >= 60 else
                        'C'  if percentage >= 50 else 'F'
                    ),
                })
            else:
                results.append({
                    'test_id':    test.id,
                    'test_title': test.title,
                    'semester':   test.semester,
                    'session':    test.session,
                    'status':     'absent' if not attempt else 'in_progress',
                    'score':      None,
                    'percentage': None,
                    'grade':      'N/A',
                    'attempt_id': attempt.id if attempt else None,
                })

        attempted = [r for r in results if r['status'] == 'attempted']
        avg_pct   = round(sum(r['percentage'] for r in attempted)/len(attempted), 1) if attempted else 0

        return Response({
            'student': {
                'name':        student.get_full_name(),
                'roll_number': roll_number,
                'department':  sp.department.name if sp.department else None,
                'college':     sp.college.name    if sp.college    else None,
                'semester':    sp.semester,
                'session':     sp.session,
            },
            'summary': {
                'total_tests': len(results),
                'attempted':   len(attempted),
                'absent':      len([r for r in results if r['status'] == 'absent']),
                'avg_percentage': avg_pct,
            },
            'results': results,
        })


# ── Student: available tests ──────────────────────────────────────────────────
class StudentTestListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_student(request.user):
            return Response({'error': 'Students only.'}, status=403)
        sp = getattr(request.user, 'student_profile', None)
        if not sp:
            return Response({'error': 'Student profile not found.'}, status=400)

        now = timezone.now()

        # Run auto-complete inline for matching tests
        published_tests = Test.objects.filter(
            status     = 'published',
            university = sp.university,
            college    = sp.college,
            department = sp.department,
        )
        for test in published_tests:
            if test.is_expired():
                for attempt in test.attempts.filter(status='started'):
                    from .tasks import _submit_attempt
                    _submit_attempt(attempt, auto=True)
                test.status = 'completed'
                test.save()

        # Get all relevant tests
        all_tests = Test.objects.filter(
            status__in = ['scheduled', 'published', 'completed'],
            university = sp.university,
            college    = sp.college,
            department = sp.department,
        )
        if sp.semester and sp.semester.strip():
            all_tests = all_tests.filter(semester=sp.semester.strip())
        if sp.session and sp.session.strip():
            all_tests = all_tests.filter(session__iexact=sp.session.strip())

        # Get attempts
        submitted_ids = set(TestAttempt.objects.filter(
            student    = request.user,
            status__in = ['submitted', 'auto_submitted']
        ).values_list('test_id', flat=True))

        started_ids = set(TestAttempt.objects.filter(
            student = request.user,
            status  = 'started'
        ).values_list('test_id', flat=True))

        live       = []
        scheduled  = []
        completed  = []
        not_given  = []

        for test in all_tests:
            base = {
                'id':               test.id,
                'title':            test.title,
                'description':      test.description,
                'duration_minutes': test.duration_minutes,
                'total_marks':      test.total_marks,
                'difficulty':       test.difficulty,
                'question_count':   test.questions.count(),
                'teacher_name':     test.teacher.get_full_name(),
                'semester':         test.semester,
                'session':          test.session,
                'scheduled_at':     test.scheduled_at,
                'expires_at':       test.expires_at(),
                'already_attempted': test.id in submitted_ids,
            }

            if test.status == 'scheduled':
                scheduled.append(base)

            elif test.status == 'published':
                # Live test — student can attempt
                live.append(base)

            elif test.status == 'completed':
                if test.id in submitted_ids:
                    completed.append(base)
                else:
                    not_given.append(base)

        return Response({
            'live':      live,
            'scheduled': scheduled,
            'completed': completed,
            'not_given': not_given,
        })


# ── Student: Start test ───────────────────────────────────────────────────────
# class StartTestView(APIView):
#     permission_classes = [IsAuthenticated]

#     def post(self, request, pk):
#         if not is_student(request.user):
#             return Response({'error': 'Students only.'}, status=403)

#         sp = getattr(request.user, 'student_profile', None)
#         if not sp:
#             return Response({'error': 'Student profile not found.'}, status=400)

#         test = get_object_or_404(Test, id=pk)

#         # Only allow starting published (live) tests
#         if test.status != 'published':
#             return Response({'error': 'This test is not live yet.'}, status=400)

#         # Check if expired
#         if test.is_expired():
#             return Response({'error': 'This test has already ended.'}, status=400)

#         # No resume — no second attempt
#         existing = TestAttempt.objects.filter(student=request.user, test=test).first()
#         if existing:
#             return Response(
#                 {'error': 'You have already attempted this test. No second attempts allowed.'},
#                 status=400
#             )

#         try:
#             attempt = TestAttempt.objects.create(
#                 student     = request.user,
#                 test        = test,
#                 total_marks = test.total_marks,
#             )
#             for question in test.questions.all():
#                 QuestionResponse.objects.create(
#                     attempt  = attempt,
#                     question = question,
#                     status   = 'not_visited',
#                 )
#             return Response({
#                 'message':    'Test started.',
#                 'attempt_id': attempt.id,
#                 'test':       StudentTestSerializer(test).data,
#             })
#         except Exception as e:
#             return Response({'error': str(e)}, status=500)






# class StartTestView(APIView):
#     permission_classes = [IsAuthenticated]

#     def post(self, request, pk):
#         if not is_student(request.user):
#             return Response({'error': 'Students only.'}, status=403)

#         sp = getattr(request.user, 'student_profile', None)
#         if not sp:
#             return Response({'error': 'Student profile not found.'}, status=400)

#         test = get_object_or_404(Test, id=pk)

#         if test.status != 'published':
#             return Response({'error': 'This test is not live yet.'}, status=400)

#         if test.is_expired():
#             return Response({'error': 'This test has already ended.'}, status=400)

#         # Check existing attempt
#         existing = TestAttempt.objects.filter(
#             student=request.user,
#             test=test
#         ).first()

#         if existing:
#             if existing.status in ['submitted', 'auto_submitted']:
#                 return Response(
#                     {'error': 'You have already completed this test. No second attempts allowed.'},
#                     status=400
#                 )
#             # If started — this is the StrictMode double-call case
#             # Return the existing attempt instead of error
#             if existing.status == 'started':
#                 return Response({
#                     'message':    'Test started.',
#                     'attempt_id': existing.id,
#                     'test':       StudentTestSerializer(test).data,
#                 })

#         # Create fresh attempt
#         try:
#             attempt = TestAttempt.objects.create(
#                 student     = request.user,
#                 test        = test,
#                 total_marks = test.total_marks,
#             )
#             for question in test.questions.all():
#                 QuestionResponse.objects.create(
#                     attempt  = attempt,
#                     question = question,
#                     status   = 'not_visited',
#                 )
#             return Response({
#                 'message':    'Test started.',
#                 'attempt_id': attempt.id,
#                 'test':       StudentTestSerializer(test).data,
#             })
#         except Exception as e:
#             # Handle race condition — attempt was just created by parallel request
#             existing = TestAttempt.objects.filter(
#                 student=request.user, test=test
#             ).first()
#             if existing:
#                 return Response({
#                     'message':    'Test started.',
#                     'attempt_id': existing.id,
#                     'test':       StudentTestSerializer(test).data,
#                 })
#             return Response({'error': str(e)}, status=500)


class StartTestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if not is_student(request.user):
            return Response({'error': 'Students only.'}, status=403)

        sp = getattr(request.user, 'student_profile', None)
        if not sp:
            return Response({'error': 'Student profile not found.'}, status=400)

        test = get_object_or_404(Test, id=pk)

        # Only allow live published tests
        if test.status != 'published':
            return Response({'error': 'This test is not live yet.'}, status=400)

        # Check if expired
        if test.is_expired():
            return Response({'error': 'This test has already ended.'}, status=400)

        # ── STRICT ONE ATTEMPT CHECK ──
        existing = TestAttempt.objects.filter(
            student = request.user,
            test    = test
        ).first()

        if existing:
            # Already submitted — block completely
            if existing.status in ['submitted', 'auto_submitted']:
                return Response({
                    'error': 'You have already completed this test. Each test can only be attempted once.'
                }, status=400)

            # Started but not submitted — also block (no resume)
            if existing.status == 'started':
                return Response({
                    'error': 'You have already started this test. Each test can only be attempted once.'
                }, status=400)

        # Create fresh attempt using get_or_create to handle race conditions
        try:
            attempt, created = TestAttempt.objects.get_or_create(
                student = request.user,
                test    = test,
                defaults = {
                    'total_marks': test.total_marks,
                    'status':      'started',
                }
            )

            # If not created — means attempt already exists (race condition)
            if not created:
                return Response({
                    'error': 'You have already attempted this test.'
                }, status=400)

            # Create response slots for every question
            for question in test.questions.all():
                QuestionResponse.objects.get_or_create(
                    attempt  = attempt,
                    question = question,
                    defaults = {'status': 'not_visited'}
                )

            return Response({
                'message':    'Test started.',
                'attempt_id': attempt.id,
                'test':       StudentTestSerializer(test).data,
            })

        except Exception as e:
            # Handle duplicate key error gracefully
            existing = TestAttempt.objects.filter(
                student = request.user,
                test    = test
            ).first()
            if existing:
                return Response({
                    'error': 'You have already attempted this test.'
                }, status=400)
            return Response({'error': str(e)}, status=500)






# ── Student: Save answer ──────────────────────────────────────────────────────
# class SaveAnswerView(APIView):
#     permission_classes = [IsAuthenticated]

#     def post(self, request, attempt_id):
#         attempt = get_object_or_404(
#             TestAttempt, id=attempt_id, student=request.user, status='started'
#         )
#         question_id     = request.data.get('question_id')
#         selected_option = request.data.get('selected_option', '')
#         status          = request.data.get('status', 'answered')
#         time_spent      = request.data.get('time_spent', 0)

#         if not question_id:
#             return Response({'error': 'question_id is required.'}, status=400)

#         response = get_object_or_404(QuestionResponse, attempt=attempt, question_id=question_id)
#         response.selected_option = selected_option.upper() if selected_option else ''
#         response.status          = status
#         response.time_spent      = time_spent
#         response.save()

#         tab_switches = request.data.get('tab_switches')
#         if tab_switches is not None:
#             attempt.tab_switches = int(tab_switches)
#             attempt.save()

#         return Response({'message': 'Answer saved.'})








class SaveAnswerView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, attempt_id):
        # Remove status='started' filter — allow saving even if status changed
        attempt = get_object_or_404(
            TestAttempt,
            id      = attempt_id,
            student = request.user,
        )

        # Don't save if already submitted
        if attempt.status in ['submitted', 'auto_submitted']:
            return Response({'message': 'Test already submitted.'}, status=200)

        question_id     = request.data.get('question_id')
        selected_option = request.data.get('selected_option', '')
        status          = request.data.get('status', 'answered')
        time_spent      = request.data.get('time_spent', 0)

        if not question_id:
            return Response({'error': 'question_id is required.'}, status=400)

        response = get_object_or_404(
            QuestionResponse,
            attempt     = attempt,
            question_id = question_id
        )

        response.selected_option = selected_option.upper() if selected_option else ''
        response.status          = status
        response.time_spent      = time_spent
        response.save()

        tab_switches = request.data.get('tab_switches')
        if tab_switches is not None:
            attempt.tab_switches = int(tab_switches)
            attempt.save()

        return Response({'message': 'Answer saved.'})


# ── Student: Submit test ──────────────────────────────────────────────────────
# class SubmitTestView(APIView):
#     permission_classes = [IsAuthenticated]

#     def post(self, request, attempt_id):
#         attempt = get_object_or_404(TestAttempt, id=attempt_id, student=request.user)

#         if attempt.status in ['submitted', 'auto_submitted']:
#             return Response({'error': 'Test already submitted.'}, status=400)

#         score = 0
#         for response in attempt.responses.all():
#             question = response.question
#             if response.selected_option == question.correct_option:
#                 response.is_correct = True
#                 score += question.marks
#             else:
#                 response.is_correct = False
#             response.save()

#         auto_submit  = request.data.get('auto_submit', False)
#         tab_switches = request.data.get('tab_switches', attempt.tab_switches)

#         attempt.status       = 'auto_submitted' if auto_submit else 'submitted'
#         attempt.submitted_at = timezone.now()
#         attempt.score        = score
#         attempt.tab_switches = tab_switches
#         attempt.save()

#         percentage = round((score/attempt.total_marks*100), 1) if attempt.total_marks > 0 else 0

#         return Response({
#             'message':      'Test submitted successfully.',
#             'score':        score,
#             'total_marks':  attempt.total_marks,
#             'percentage':   percentage,
#             'tab_switches': attempt.tab_switches,
#             'attempt_id':   attempt.id,
#         })








class SubmitTestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, attempt_id):
        attempt = get_object_or_404(
            TestAttempt,
            id      = attempt_id,
            student = request.user,
        )

        # If already submitted — return success silently (don't error)
        if attempt.status in ['submitted', 'auto_submitted']:
            percentage = round(
                (attempt.score / attempt.total_marks * 100), 1
            ) if attempt.total_marks and attempt.total_marks > 0 else 0
            return Response({
                'message':      'Test already submitted.',
                'score':        attempt.score,
                'total_marks':  attempt.total_marks,
                'percentage':   percentage,
                'tab_switches': attempt.tab_switches,
                'attempt_id':   attempt.id,
            }, status=200)

        # Calculate score
        score = 0
        for response in attempt.responses.all():
            question = response.question
            if response.selected_option == question.correct_option:
                response.is_correct = True
                score += question.marks
            else:
                response.is_correct = False
            response.save()

        auto_submit  = request.data.get('auto_submit', False)
        tab_switches = request.data.get('tab_switches', attempt.tab_switches)

        attempt.status       = 'auto_submitted' if auto_submit else 'submitted'
        attempt.submitted_at = timezone.now()
        attempt.score        = score
        attempt.tab_switches = tab_switches
        attempt.save()

        percentage = round(
            (score / attempt.total_marks * 100), 1
        ) if attempt.total_marks and attempt.total_marks > 0 else 0

        return Response({
            'message':      'Test submitted successfully.',
            'score':        score,
            'total_marks':  attempt.total_marks,
            'percentage':   percentage,
            'tab_switches': attempt.tab_switches,
            'attempt_id':   attempt.id,
        })

# ── Student: Get result ───────────────────────────────────────────────────────
class TestResultView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, attempt_id):
        attempt = get_object_or_404(
            TestAttempt,
            id         = attempt_id,
            student    = request.user,
            status__in = ['submitted', 'auto_submitted']
        )
        responses_data = []
        for resp in attempt.responses.select_related('question').all():
            q = resp.question
            responses_data.append({
                'question_id':     q.id,
                'order':           q.order,
                'question_text':   q.question_text,
                'option_a':        q.option_a,
                'option_b':        q.option_b,
                'option_c':        q.option_c,
                'option_d':        q.option_d,
                'correct_option':  q.correct_option,
                'explanation':     q.explanation,
                'selected_option': resp.selected_option,
                'is_correct':      resp.is_correct,
                'status':          resp.status,
            })
        percentage = round((attempt.score/attempt.total_marks*100), 1) if attempt.total_marks > 0 else 0
        return Response({
            'attempt_id':   attempt.id,
            'test_title':   attempt.test.title,
            'score':        attempt.score,
            'total_marks':  attempt.total_marks,
            'percentage':   percentage,
            'tab_switches': attempt.tab_switches,
            'started_at':   attempt.started_at,
            'submitted_at': attempt.submitted_at,
            'responses':    responses_data,
        })


# ── Student: Result history ───────────────────────────────────────────────────
class StudentResultHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_student(request.user):
            return Response({'error': 'Students only.'}, status=403)
        attempts = TestAttempt.objects.filter(
            student    = request.user,
            status__in = ['submitted', 'auto_submitted']
        ).select_related('test').order_by('-submitted_at')

        results = []
        for attempt in attempts:
            percentage = round((attempt.score/attempt.total_marks*100), 1) if attempt.total_marks > 0 else 0
            results.append({
                'attempt_id':   attempt.id,
                'test_id':      attempt.test.id,
                'test_title':   attempt.test.title,
                'semester':     attempt.test.semester,
                'session':      attempt.test.session,
                'score':        attempt.score,
                'total_marks':  attempt.total_marks,
                'percentage':   percentage,
                'tab_switches': attempt.tab_switches,
                'submitted_at': attempt.submitted_at,
                'grade': (
                    'A+' if percentage >= 90 else 'A'  if percentage >= 80 else
                    'B+' if percentage >= 70 else 'B'  if percentage >= 60 else
                    'C'  if percentage >= 50 else 'F'
                ),
            })

        avg_pct = round(sum(r['percentage'] for r in results)/len(results), 1) if results else 0
        return Response({
            'results': results,
            'summary': {
                'total_attempted': len(results),
                'avg_percentage':  avg_pct,
                'best_score':      max((r['percentage'] for r in results), default=0),
                'worst_score':     min((r['percentage'] for r in results), default=0),
            }
        })


# ── Notices ───────────────────────────────────────────────────────────────────
class NoticeListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from django.db.models import Q
        tp = getattr(request.user, 'teacher_profile', None)
        sp = getattr(request.user, 'student_profile', None)
        if tp:
            notices = Notice.objects.filter(teacher=request.user)
        elif sp:
            notices = Notice.objects.filter(
                department = sp.department,
                college    = sp.college,
                university = sp.university,
            ).filter(
                Q(semester='') | Q(semester=sp.semester)
            ).filter(
                Q(session='') | Q(session__iexact=sp.session)
            )
        else:
            notices = Notice.objects.none()
        data = [{
            'id':           n.id,
            'title':        n.title,
            'body':         n.body,
            'semester':     n.semester,
            'session':      n.session,
            'date':         n.date,
            'created_at':   n.created_at,
            'teacher_name': n.teacher.get_full_name(),
        } for n in notices.order_by('-created_at')]
        return Response({'notices': data})

    def post(self, request):
        if not is_teacher(request.user):
            return Response({'error': 'Teachers only.'}, status=403)
        tp = getattr(request.user, 'teacher_profile', None)
        notice = Notice.objects.create(
            teacher    = request.user,
            title      = request.data.get('title', ''),
            body       = request.data.get('body', ''),
            semester   = request.data.get('semester', ''),
            session    = request.data.get('session', ''),
            date       = request.data.get('date') or None,
            department = tp.department if tp else None,
            college    = tp.college    if tp else None,
            university = tp.university if tp else None,
        )
        return Response({'message': 'Notice posted.', 'id': notice.id}, status=201)


class DeleteNoticeView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return get_object_or_404(Notice, id=self.kwargs['pk'], teacher=self.request.user)


# ── Student: Ping (heartbeat while test is active) ────────────────────────────
class PingView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, attempt_id):
        attempt = get_object_or_404(
            TestAttempt, id=attempt_id, student=request.user
        )
        if attempt.status != 'started':
            return Response({'message': 'ok'})

        current_question = request.data.get('current_question', 0)
        answers_given    = request.data.get('answers_given', 0)

        session, _ = LiveSession.objects.get_or_create(attempt=attempt)
        session.is_active        = True
        session.current_question = current_question
        session.answers_given    = answers_given
        session.save()

        return Response({'message': 'ok'})


# ── Teacher: Live monitoring data ─────────────────────────────────────────────
class LiveMonitorView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, test_id):
        if not is_teacher(request.user):
            return Response({'error': 'Teachers only.'}, status=403)

        test = get_object_or_404(Test, id=test_id, teacher=request.user)

        from django.utils import timezone as tz
        from datetime import timedelta
        now = tz.now()

        # Mark inactive if no ping in last 30 seconds
        LiveSession.objects.filter(
            attempt__test = test,
            last_ping__lt = now - timedelta(seconds=30),
            is_active     = True,
        ).update(is_active=False)

        # Get all attempts for this test
        attempts = TestAttempt.objects.filter(
            test=test
        ).select_related('student', 'student__student_profile', 'live_session')

        students = []
        for attempt in attempts:
            sp  = getattr(attempt.student, 'student_profile', None)
            ls  = getattr(attempt, 'live_session', None)

            time_spent = None
            if attempt.started_at:
                if attempt.submitted_at:
                    delta = attempt.submitted_at - attempt.started_at
                else:
                    delta = now - attempt.started_at
                time_spent = int(delta.total_seconds() // 60)

            students.append({
                'attempt_id':        attempt.id,
                'student_name':      attempt.student.get_full_name(),
                'roll_number':       sp.roll_number if sp else '—',
                'status':            attempt.status,
                'tab_switches':      attempt.tab_switches,
                'score':             attempt.score,
                'total_marks':       attempt.total_marks,
                'started_at':        attempt.started_at,
                'submitted_at':      attempt.submitted_at,
                'time_spent_min':    time_spent,
                'is_online':         ls.is_active if ls else False,
                'current_question':  ls.current_question if ls else 0,
                'answers_given':     ls.answers_given    if ls else 0,
                'last_ping':         ls.last_ping        if ls else None,
                'percentage': round(
                    (attempt.score / attempt.total_marks * 100), 1
                ) if attempt.score is not None and attempt.total_marks else None,
            })

        # Sort — online first, then by name
        students.sort(key=lambda s: (not s['is_online'], s['student_name']))

        submitted = [s for s in students if s['status'] in ['submitted','auto_submitted']]
        scores    = [s['percentage'] for s in submitted if s['percentage'] is not None]

        return Response({
            'test': {
                'id':               test.id,
                'title':            test.title,
                'status':           test.status,
                'duration_minutes': test.duration_minutes,
                'scheduled_at':     test.scheduled_at,
                'expires_at':       test.expires_at(),
                'total_questions':  test.questions.count(),
                'total_marks':      test.total_marks,
            },
            'summary': {
                'total_students':   len(students),
                'online':           len([s for s in students if s['is_online']]),
                'submitted':        len(submitted),
                'not_started':      len([s for s in students if s['status'] == 'started' and not s['is_online']]),
                'avg_score':        round(sum(scores)/len(scores), 1) if scores else None,
                'highest_score':    max(scores) if scores else None,
                'lowest_score':     min(scores) if scores else None,
            },
            'students': students,
        })


# ── Teacher: All live tests summary ──────────────────────────────────────────
class LiveTestsSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_teacher(request.user):
            return Response({'error': 'Teachers only.'}, status=403)

        tests = Test.objects.filter(
            teacher = request.user,
            status  = 'published',
        )

        data = []
        for test in tests:
            if test.is_expired():
                continue
            total     = test.attempts.count()
            submitted = test.attempts.filter(status__in=['submitted','auto_submitted']).count()
            online    = LiveSession.objects.filter(
                attempt__test = test,
                is_active     = True,
            ).count()
            data.append({
                'id':               test.id,
                'title':            test.title,
                'duration_minutes': test.duration_minutes,
                'scheduled_at':     test.scheduled_at,
                'expires_at':       test.expires_at(),
                'total_students':   total,
                'online':           online,
                'submitted':        submitted,
                'question_count':   test.questions.count(),
                'semester':         test.semester,
                'session':          test.session,
            })

        return Response({'live_tests': data})