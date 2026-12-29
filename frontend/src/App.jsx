import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import FindJobs from './pages/FindJobs'
import JobDetails from './pages/JobDetails'
import DashboardPlaceholder from './pages/DashboardPlaceholder'
import ProtectedRoute from './components/ProtectedRoute'
import PlaceholderPage from './components/PlaceholderPage'

import JobSeekerLayout from './dashboards/jobseeker/JobSeekerLayout'
import Overview from './dashboards/jobseeker/Overview'
import PersonalInfo from './dashboards/jobseeker/PersonalInfo'
import Documents from './dashboards/jobseeker/Documents'
import Skills from './dashboards/jobseeker/Skills'
import EducationExperience from './dashboards/jobseeker/EducationExperience'
import MyApplications from './dashboards/jobseeker/MyApplications'
import SavedJobs from './dashboards/jobseeker/SavedJobs'

import RecruiterLayout from './dashboards/recruiter/RecruiterLayout'
import RecruiterOverview from './dashboards/recruiter/RecruiterOverview'
import CompanyProfile from './dashboards/recruiter/CompanyProfile'
import JobForm from './dashboards/recruiter/JobForm'
import MyJobs from './dashboards/recruiter/MyJobs'
import Applicants from './dashboards/recruiter/Applicants'
import AdminLayout from './dashboards/admin/AdminLayout'
import AdminOverview from './dashboards/admin/AdminOverview'
import AdminJobs from './dashboards/admin/AdminJobs'
import AdminUsers from './dashboards/admin/AdminUsers'
import AdminReports from './dashboards/admin/AdminReports'

import Companies from './pages/Companies'
import CareerAdvice from './pages/CareerAdvice'

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<FindJobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route path="/companies" element={<Companies />} />
<Route path="/career-advice" element={<CareerAdvice />} />

        {/* Auth pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Job seeker */}
        <Route element={<ProtectedRoute roles={['jobseeker']} />}>
          <Route path="/dashboard" element={<JobSeekerLayout />}>
            <Route index element={<Overview />} />
            <Route path="applications" element={<MyApplications />} />
            <Route path="saved" element={<SavedJobs />} />
            <Route path="profile" element={<PersonalInfo />} />
            <Route path="documents" element={<Documents />} />
            <Route path="skills" element={<Skills />} />
            <Route path="career" element={<EducationExperience />} />
          </Route>
        </Route>

        {/* Recruiter */}
        <Route element={<ProtectedRoute roles={['recruiter']} />}>
          <Route path="/recruiter" element={<RecruiterLayout />}>
            <Route index element={<RecruiterOverview />} />
            <Route path="company" element={<CompanyProfile />} />
            <Route path="jobs" element={<MyJobs />} />
            <Route path="jobs/new" element={<JobForm />} />
            <Route path="jobs/:id/edit" element={<JobForm />} />
            <Route path="jobs/:id/applicants" element={<Applicants />} />
          </Route>
        </Route>

        {/* Admin (built in Phase 8) */}
                <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="jobs" element={<AdminJobs />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="reports" element={<AdminReports />} />
          </Route>
        </Route>

        <Route path="*" element={<PlaceholderPage title="Page not found" />} />
      </Route>
    </Routes>
  )
}

export default App