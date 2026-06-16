from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', views.ProfileView.as_view(), name='profile'),
    

    # Profile update with multipart/form-data support
    path('profile/update/',views.UpdateProfileView.as_view(), name='update-profile'),
    path('academic-data/', views.AcademicDataView.as_view(), name='academic-data'),
    # Forgot password
    path('forgot-password/send-otp/', views.SendOTPView.as_view(), name='send-otp'),
    path('forgot-password/verify-otp/', views.VerifyOTPView.as_view(), name='verify-otp'),
    path('forgot-password/reset/', views.ResetPasswordView.as_view(), name='reset-password'),



    # Admin
    path('admin/stats/',                    views.AdminStatsView.as_view(),       name='admin-stats'),
    path('admin/universities/',             views.UniversityListView.as_view(),   name='admin-universities'),
    path('admin/universities/<int:pk>/',    views.UniversityListView.as_view(),   name='admin-university-delete'),
    path('admin/colleges/',                 views.CollegeListView.as_view(),      name='admin-colleges'),
    path('admin/colleges/<int:pk>/',        views.CollegeListView.as_view(),      name='admin-college-delete'),
    path('admin/departments/',              views.DepartmentListView.as_view(),   name='admin-departments'),
    path('admin/departments/<int:pk>/',     views.DepartmentListView.as_view(),   name='admin-department-delete'),
    path('admin/users/',                    views.AdminUsersView.as_view(),       name='admin-users'),
    path('admin/users/<int:pk>/',           views.AdminUsersView.as_view(),       name='admin-user-detail'),
]


