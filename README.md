# AI-CBT Platform

AI-CBT Platform is a role-based web application for universities and colleges where teachers upload study material, generate AI-assisted tests, and students take secure CBT-style exams.


# Admin password for backend access

Admin@2003-user_id
Admin@2003 - password

## Finalized scope

- Backend: Django + Django REST Framework + PostgreSQL
- Frontend: React + Tailwind CSS + Socket.IO client
- AI: OpenAI via `langchain-openai`
- File ingestion: PDF and Word document processing
- Proctoring: tab-switch tracking plus local face-presence detection only
- Privacy rule: no teacher live video view, no screenshots, no face image storage
- Enforcement rule: if no face is detected continuously for 30 seconds during a running test, auto-submit the attempt

## Architecture note

This scaffold uses Django ORM for core app models because it fits Django apps, admin, and DRF cleanly. `sqlalchemy` remains in dependencies so we can add reporting or service-layer extensions later if needed.

## make new admin

Create admin user via Django shell:


from django.contrib.auth import get_user_model
User = get_user_model()

u = User.objects.create_user(
    username   = 'admin',
    email      = 'admin@example.com',
    password   = 'admin123',
    first_name = 'Admin',
    last_name  = 'User',
)
u.role      = 'admin'
u.is_staff  = True
u.is_active = True
u.save()

print('✅ Admin created! Username: admin | Password: admin123')




