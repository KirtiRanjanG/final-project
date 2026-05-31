from django.urls import path
from . import views

urlpatterns = [
    # Teacher — test creation
    path('upload-pdf/',         views.UploadPDFView.as_view(),         name='upload-pdf'),
    path('generate-questions/', views.GenerateQuestionsView.as_view(), name='generate-questions'),
    path('create/',             views.CreateTestView.as_view(),        name='create-test'),
    path('my-tests/',           views.TeacherTestListView.as_view(),   name='teacher-tests'),
    path('by-status/',          views.TestsByStatusView.as_view(),     name='tests-by-status'),
    path('history/',            views.TeacherTestHistoryView.as_view(),name='teacher-history'),
    path('<int:pk>/',            views.TestDetailView.as_view(),        name='test-detail'),
    path('<int:pk>/schedule/',  views.ScheduleTestView.as_view(),      name='schedule-test'),
    path('<int:pk>/delete/',    views.DeleteTestView.as_view(),        name='delete-test'),
    path('<int:pk>/draft/',     views.GetDraftTestView.as_view(),      name='get-draft'),
    path('<int:pk>/update/',    views.UpdateDraftTestView.as_view(),   name='update-draft'),

    # Monitoring
    path('monitor/live/',            views.LiveTestsSummaryView.as_view(), name='live-tests-summary'),
    path('monitor/<int:test_id>/',   views.LiveMonitorView.as_view(),      name='live-monitor'),

    # Question management
    path('question/<int:pk>/update/', views.UpdateQuestionView.as_view(), name='update-question'),
    path('question/<int:pk>/delete/', views.DeleteQuestionView.as_view(), name='delete-question'),

    # Student
    path('student/available/',                         views.StudentTestListView.as_view(),      name='student-tests'),
    path('student/<int:pk>/start/',                    views.StartTestView.as_view(),            name='start-test'),
    path('student/attempt/<int:attempt_id>/ping/',     views.PingView.as_view(),                 name='ping'),
    path('student/attempt/<int:attempt_id>/save/',     views.SaveAnswerView.as_view(),           name='save-answer'),
    path('student/attempt/<int:attempt_id>/submit/',   views.SubmitTestView.as_view(),           name='submit-test'),
    path('student/attempt/<int:attempt_id>/result/',   views.TestResultView.as_view(),           name='test-result'),
    path('student/results/history/',                   views.StudentResultHistoryView.as_view(), name='student-history'),
    path('student/result-by-roll/',                    views.StudentResultByRollView.as_view(),  name='result-by-roll'),

    # Notices
    path('notices/',                 views.NoticeListView.as_view(),   name='notices'),
    path('notices/<int:pk>/delete/', views.DeleteNoticeView.as_view(), name='delete-notice'),
]