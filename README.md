# JobSetu — Full-Stack Job Portal & Recruitment Platform

JobSetu is a MERN-stack web application that connects job seekers with recruiters and gives administrators full moderation control over listings, users, and reported jobs.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS v4, React Router, Axios, Lucide Icons, Recharts, React Hot Toast
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Multer, Express Validator
- **Database & Storage:** MongoDB Atlas, Cloudinary (profile photos, company logos, resumes)

## Features
- **Authentication & RBAC:** Registration with email verification, login with JWT, forgot/reset password, and role-based access (`jobseeker`, `recruiter`, `admin`).
- **Job Seeker:** Profile management with completion percentage, Cloudinary photo/resume upload, skills/education/experience, job search with filters & pagination, apply/withdraw, save jobs, skill-based recommendations, and job reporting.
- **Recruiter:** Company profile with logo upload, post/edit/close/delete jobs, applicant review, resume view/download, status updates, and interview scheduling.
- **Admin:** Live platform analytics with Recharts, approve/reject/feature/delete jobs, activate/deactivate users, and review reported jobs.

## Local Setup

### 1. Backend
```bash
cd backend
npm install