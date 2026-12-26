import { NavLink, useLocation } from "react-router-dom";
import {
  Bell,
  Home,
  FileText,
  Upload,
  User,
  MessageCircle,
  Clock,
  Users,
  Folder,
  GraduationCap,
  Link as LinkIcon,
  Calendar,
} from "lucide-react";

const getNavByRole = (role, level) => {
  if (role === "Student") {
    // Postgraduate: full proposal + supervisor flow
    if (level === "Postgraduate") {
      return [
        { name: "Home", path: "/student", icon: Home },
        {
          name: "Submit Proposal",
          path: "/student/submit-proposal",
          icon: FileText,
        },
        { name: "Upload Files", path: "/student/upload-files", icon: Upload },
        { name: "Supervisor", path: "/student/supervisor", icon: User },
        { name: "Feedback", path: "/student/feedback", icon: MessageCircle },
        { name: "Notifications", path: "/student/notifications", icon: Bell },
      ];
    }
    // Undergraduate: supervisor already assigned — no proposal, no request
    return [
      { name: "Home", path: "/student", icon: Home },
      { name: "Upload Files", path: "/student/upload-files", icon: Upload },
      { name: "Feedback", path: "/student/feedback", icon: MessageCircle },
      { name: "Notifications", path: "/student/notifications", icon: Bell },
    ];
  }
  if (role === "Lecturer") {
    return [
      { name: "Home", path: "/lecturer", icon: Home },
      {
        name: "Pending Requests",
        path: "/lecturer/pending-requests",
        icon: Clock,
      },
      {
        name: "Assigned Students",
        path: "/lecturer/assigned-students",
        icon: Users,
      },
      { name: "Files", path: "/lecturer/files", icon: Folder },
    ];
  }
  if (role === "Admin") {
    return [
      { name: "Home", path: "/admin", icon: Home },
      { name: "Manage Students", path: "/admin/students", icon: Users },
      {
        name: "Manage Lecturers",
        path: "/admin/lecturers",
        icon: GraduationCap,
      },
      {
        name: "Assign Supervisor",
        path: "/admin/assign-supervisor",
        icon: LinkIcon,
      },
      { name: "Deadlines", path: "/admin/deadlines", icon: Calendar },
      { name: "Projects", path: "/admin/projects", icon: Folder },
    ];
  }
  return [];
};

const Sidebar = ({ open, setOpen, userRole, userLevel }) => {
  const { pathname } = useLocation();
  const items = getNavByRole(userRole, userLevel);

  const isActive = (path) =>
    pathname === path || pathname.startsWith(path + "/");

  const NavList = ({ onNavigate }) => (
    <nav className="flex-1 px-4 py-6 space-y-2">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.path);
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === `/${userRole?.toLowerCase()}`}
            onClick={onNavigate}
            className={`flex items-center px-4 py-3 rounded transition-all duration-200 ${
              active
                ? "bg-blue-50 text-blue-700 border-r-4 border-blue-500"
                : "text-slate-700 hover:bg-slate-100 hover:text-blue-600"
            }`}
          >
            <Icon
              className={`w-5 h-5 shrink-0 ${active ? "text-blue-600" : "text-slate-600"}`}
            />
            <span
              className={`ml-3 font-medium ${open ? "block" : "hidden lg:hidden"}`}
            >
              {item.name}
            </span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      <div
        className={`hidden lg:block fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white border-r border-slate-200 transition-all duration-300 z-30 ${
          open ? "w-64" : "w-20"
        }`}
      >
        <div className="flex flex-col h-full">
          <NavList />
          {open && (
            <div className="p-4 border-t border-slate-200">
              <p className="text-xs text-slate-500 text-center">
                AnchorSphere v1.0
              </p>
            </div>
          )}
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 w-64 bg-white z-50 lg:hidden transform transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full pt-16">
          <NavList onNavigate={() => setOpen(false)} />
          <div className="p-4 border-t border-slate-200">
            <p className="text-xs text-slate-500 text-center">
              AnchorSphere v1.0
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
