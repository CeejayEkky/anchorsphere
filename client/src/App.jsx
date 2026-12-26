import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Loader } from "lucide-react";
import { ToastContainer } from "react-toastify";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";

import DashboardLayout from "./components/layout/DashboardLayout";

import StudentDashboard from "./pages/student/StudentDashboard";
import SubmitProposal from "./pages/student/SubmitProposal";
import UploadFiles from "./pages/student/UploadFiles";
import SupervisorPage from "./pages/student/SupervisorPage";
import FeedbackPage from "./pages/student/FeedbackPage";
import NotificationsPage from "./pages/student/NotificationsPage";

import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import PendingRequests from "./pages/teacher/PendingRequests";
import AssignedStudents from "./pages/teacher/AssignedStudents";
import TeacherFiles from "./pages/teacher/TeacherFiles";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageStudents from "./pages/admin/ManageStudents";
import ManageTeachers from "./pages/admin/ManageTeachers";
import AssignSupervisor from "./pages/admin/AssignSupervisor";
import DeadlinesPage from "./pages/admin/DeadlinesPage";
import ProjectsPage from "./pages/admin/ProjectsPage";

import NotFound from "./pages/NotFound";
import { getUser } from "./store/slices/authSlice";
import { getAllUsers, getAllProjects } from "./store/slices/adminSlice";
import { fetchDashboardStats } from "./store/slices/studentSlice";

const ProtectedRoute = ({ children, allowedRoles, allowedLevels }) => {
  const { authUser } = useSelector((s) => s.auth);
  if (!authUser) return <Navigate to="/login" replace />;

  const role = authUser.role;
  const level = authUser.level;

  const roleOk = !allowedRoles?.length || allowedRoles.includes(role);
  const levelOk = !allowedLevels?.length || allowedLevels.includes(level);

  if (!roleOk || !levelOk) {
    const dest =
      role === "Admin"
        ? "/admin"
        : role === "Lecturer"
          ? "/lecturer"
          : "/student";
    return <Navigate to={dest} replace />;
  }
  return children;
};

const App = () => {
  const { authUser, isCheckingAuth } = useSelector((s) => s.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getUser());
  }, [dispatch]);

  useEffect(() => {
    if (!authUser || isCheckingAuth) return;
    if (authUser.role === "Admin") {
      dispatch(getAllUsers());
      dispatch(getAllProjects());
    }
    if (authUser.role === "Student") {
      dispatch(fetchDashboardStats());
    }
  }, [authUser, isCheckingAuth, dispatch]);

  if (isCheckingAuth && !authUser) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <DashboardLayout userRole="Admin" />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="students" element={<ManageStudents />} />
          <Route path="lecturers" element={<ManageTeachers />} />
          <Route path="assign-supervisor" element={<AssignSupervisor />} />
          <Route path="deadlines" element={<DeadlinesPage />} />
          <Route path="projects" element={<ProjectsPage />} />
        </Route>

        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={["Student"]}>
              <DashboardLayout userRole="Student" userLevel={authUser?.level} />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentDashboard />} />
          {/* PG only */}
          <Route
            path="submit-proposal"
            element={
              <ProtectedRoute
                allowedRoles={["Student"]}
                allowedLevels={["Postgraduate"]}
              >
                <SubmitProposal />
              </ProtectedRoute>
            }
          />
          <Route path="upload-files" element={<UploadFiles />} />
          <Route
            path="supervisor"
            element={
              <ProtectedRoute
                allowedRoles={["Student"]}
                allowedLevels={["Postgraduate"]}
              >
                <SupervisorPage />
              </ProtectedRoute>
            }
          />
          <Route path="feedback" element={<FeedbackPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        <Route
          path="/lecturer"
          element={
            <ProtectedRoute allowedRoles={["Lecturer"]}>
              <DashboardLayout userRole="Lecturer" />
            </ProtectedRoute>
          }
        >
          <Route index element={<TeacherDashboard />} />
          <Route path="pending-requests" element={<PendingRequests />} />
          <Route path="assigned-students" element={<AssignedStudents />} />
          <Route path="files" element={<TeacherFiles />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <ToastContainer theme="dark" position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
};

export default App;
