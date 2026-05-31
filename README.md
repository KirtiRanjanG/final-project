# AI-CBT Platform

AI-CBT Platform is a role-based web application for universities and colleges where teachers upload study material, generate AI-assisted tests, and students take secure CBT-style exams.


# Admin password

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

## 30-day execution plan

### Week 1: Core foundation

- Day 1: Create repo structure, environment files, README, base backend/frontend scaffolding
- Day 2: Configure Django settings, PostgreSQL, custom user model, role model design
- Day 3: Build `academics` models for university, college, department
- Day 4: Build `accounts` APIs for teacher/student registration and login
- Day 5: Build frontend auth pages and protected routing
- Day 6: Create teacher/student dashboard shells and shared layout
- Day 7: Verify auth flow end-to-end and clean up validation/errors

### Week 2: Teacher test creation

- Day 8: Add file upload flow for PDF/Word documents
- Day 9: Extract text from uploaded content and store document metadata
- Day 10: Implement AI topic extraction service
- Day 11: Implement AI MCQ generation by difficulty and question count
- Day 12: Build question review/edit screen for teachers
- Day 13: Publish test only to mapped department/college/university students
- Day 14: Add teacher test list, publish status, and delete workflow

### Week 3: Student exam engine

- Day 15: Build student dashboard with scoped available tests
- Day 16: Build MCQ CBT interface with timer and navigation
- Day 17: Build coding test domain models and coding question generation flow
- Day 18: Integrate Monaco editor and language selector
- Day 19: Add code execution service placeholder using Judge0 or Docker sandbox
- Day 20: Add submission, scoring, and one-attempt-only enforcement
- Day 21: Build result page with review, analytics, and performance summary

### Week 4: Monitoring, leaderboard, sharing, polish

- Day 22: Add tab-switch detection and backend violation logging
- Day 23: Add local face-presence detector with no image upload/storage
- Day 24: Enforce 30-second no-face auto-submit rule
- Day 25: Build teacher monitoring dashboard for violations and active attempts
- Day 26: Build leaderboard ranking by score, time, and submission timestamp
- Day 27: Add WhatsApp leaderboard sharing and copy-to-clipboard
- Day 28: Add profile pages for teachers and students
- Day 29: Test complete flows, permissions, monitoring, and edge cases
- Day 30: Deployment prep, production env review, and project documentation

