import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Cell,
} from "recharts";
import { useDispatch, useSelector } from "react-redux";
import { X, Plus, User, Box, AlertCircle, Folder, AlertTriangle, FileText } from "lucide-react";
import AddStudent from "../../components/modal/AddStudent";
import AddTeacher from "../../components/modal/AddTeacher";
import {
  getAllProjects, getDashboardStats,
} from "../../store/slices/adminSlice";
import { getNotifications } from "../../store/slices/notificationSlice";
import { toggleStudentModal, toggleTeacherModal } from "../../store/slices/popupSlice";
import { downloadProjectFile } from "../../store/slices/projectSlice";

const AdminDashboard = () => {
  const { isCreateStudentModalOpen, isCreateTeacherModalOpen } = useSelector((s) => s.popup);
  const { stats, projects } = useSelector((s) => s.admin);
  const notifications = useSelector((s) => s.notification.list);
  const dispatch = useDispatch();

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportSearch, setReportSearch] = useState("");

  useEffect(() => {
    dispatch(getDashboardStats());
    dispatch(getNotifications());
    dispatch(getAllProjects());
  }, [dispatch]);

  const nearingDeadlines = useMemo(() => {
    const now = new Date();
    const threeDays = 3 * 24 * 60 * 60 * 1000;
    return (projects || []).filter((p) => {
      if (!p.deadline) return false;
      const d = new Date(p.deadline);
      return d >= now && d.getTime() - now.getTime() <= threeDays;
    }).length;
  }, [projects]);

  const files = useMemo(() => {
    return (projects || []).flatMap((p) =>
      (p.files || []).map((f) => ({
        projectId: p._id,
        fileId: f._id,
        originalName: f.originalName,
        projectTitle: p.title,
        studentName: p.student?.name,
      }))
    );
  }, [projects]);

  const filteredFiles = files.filter((f) => {
    const q = reportSearch.toLowerCase();
    return (
      (f.originalName || "").toLowerCase().includes(q) ||
      (f.projectTitle || "").toLowerCase().includes(q) ||
      (f.studentName || "").toLowerCase().includes(q)
    );
  });

  const handleDownload = async (projectId, fileId, name) => {
    const res = await dispatch(downloadProjectFile({ projectId, fileId }));
    if (!res.payload?.blob) return;
    const url = window.URL.createObjectURL(new Blob([res.payload.blob]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", name || "download");
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const supervisorsBucket = useMemo(() => {
    const map = new Map();
    (projects || []).forEach((p) => {
      if (!p?.supervisor?.name) return;
      map.set(p.supervisor.name, (map.get(p.supervisor.name) || 0) + 1);
    });
    return Array.from(map, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [projects]);

  const latestNotifications = useMemo(
    () => (notifications || []).slice(0, 6),
    [notifications]
  );

  const getBadgeClasses = (type, priority) => {
    const t = (type || "").toLowerCase();
    const p = (priority || "").toLowerCase();
    if (["rejection", "reject"].includes(t)) return "bg-red-100 text-red-800";
    if (["approval", "approved"].includes(t)) return "bg-green-100 text-green-800";
    if (["deadline", "due"].includes(t)) return "bg-orange-100 text-orange-800";
    if (t === "request") return "bg-blue-100 text-blue-800";
    if (t === "feedback") return "bg-purple-100 text-purple-800";
    if (t === "meeting") return "bg-cyan-100 text-cyan-800";
    if (p === "high") return "bg-red-100 text-red-800";
    if (p === "medium") return "bg-yellow-100 text-yellow-800";
    return "bg-slate-100 text-slate-800";
  };

  const dashboardStats = [
    { title: "Total Students", value: stats?.totalStudents ?? 0, Icon: User, color: "text-blue-600", bg: "bg-blue-100" },
    { title: "Total Lecturers", value: stats?.totalTeachers ?? 0, Icon: Box, color: "text-green-600", bg: "bg-green-100" },
    { title: "Pending Requests", value: stats?.pendingRequests ?? 0, Icon: AlertCircle, color: "text-orange-600", bg: "bg-orange-100" },
    { title: "Active Projects", value: stats?.totalProjects ?? 0, Icon: Folder, color: "text-yellow-600", bg: "bg-yellow-100" },
    { title: "Approaching Deadlines", value: nearingDeadlines, Icon: AlertTriangle, color: "text-red-600", bg: "bg-red-100" },
  ];

  const actionBtns = [
    { label: "Add Student", onClick: () => dispatch(toggleStudentModal()), cls: "btn-primary", Icon: Plus },
    { label: "Add Lecturer", onClick: () => dispatch(toggleTeacherModal()), cls: "btn-secondary", Icon: Plus },
    { label: "View Reports", onClick: () => setIsReportModalOpen(true), cls: "btn-outline", Icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-blue-100">Manage the entire project management system.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {dashboardStats.map((it) => (
          <div key={it.title} className={`${it.bg} rounded-lg p-4`}>
            <div className="flex items-center">
              <div className="p-2 bg-white/50 rounded-lg">
                <it.Icon className={`w-6 h-6 ${it.color}`} />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-slate-600">{it.title}</p>
                <p className="text-lg font-semibold text-slate-800">{it.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="card-header">
            <h3 className="card-title">Project Distribution by Supervisor</h3>
          </div>
          <div className="p-4">
            {supervisorsBucket.length === 0 ? (
              <div className="h-64 flex items-center justify-center bg-slate-50 rounded text-slate-500">
                No data
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={supervisorsBucket} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#334155" }} interval={0} height={50} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#334155" }} />
                    <Tooltip
                      cursor={{ fill: "rgba(99,102,241,0.05)" }}
                      formatter={(v) => [v, "Projects Assigned"]}
                      labelFormatter={(l) => `Supervisor: ${l}`}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {supervisorsBucket.map((_, i) => {
                        const colors = ["#1E3A8A", "#2563EB", "#3B82F6", "#60A5FA", "#93C5FD"];
                        return <Cell key={i} fill={colors[i % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Activity</h3>
          </div>
          <div className="space-y-3">
            {latestNotifications.length === 0 && (
              <div className="text-slate-500 text-sm">No recent notifications</div>
            )}
            {latestNotifications.map((m, i) => (
              <div key={m._id || i} className="flex items-start text-sm">
                <div className={`mt-1.5 w-2 h-2 rounded-full mr-3 ${
                  m.priority === "high" ? "bg-red-500"
                  : m.priority === "medium" ? "bg-yellow-500"
                  : "bg-slate-400"
                }`} />
                <div className="flex-1">
                  <p className="font-medium text-slate-800">{m.message}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${getBadgeClasses(m.type, m.priority)}`}>
                      {m.type}
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs font-medium capitalize bg-slate-100 text-slate-700">
                      {m.priority}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Quick Actions</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {actionBtns.map((btn) => (
            <button
              key={btn.label}
              className={`${btn.cls} flex items-center justify-center space-x-2`}
              onClick={btn.onClick}
            >
              <btn.Icon className="w-5 h-5" />
              <span>{btn.label}</span>
            </button>
          ))}
        </div>
      </div>

      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-700">All Files</h3>
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              className="input w-full mb-4"
              placeholder="Search by file name, project title, or student name"
              value={reportSearch}
              onChange={(e) => setReportSearch(e.target.value)}
            />
            {filteredFiles.length === 0 ? (
              <div className="text-slate-500">No files found.</div>
            ) : (
              <div className="space-y-2">
                {filteredFiles.map((f) => (
                  <div
                    key={`${f.projectId}-${f.fileId}`}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-slate-800 truncate">{f.originalName}</div>
                      <div className="text-sm text-slate-500 truncate">
                        {f.projectTitle} — {f.studentName}
                      </div>
                    </div>
                    <button
                      className="btn-outline btn-small ml-3 shrink-0"
                      onClick={() => handleDownload(f.projectId, f.fileId, f.originalName)}
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {isCreateStudentModalOpen && <AddStudent />}
      {isCreateTeacherModalOpen && <AddTeacher />}
    </div>
  );
};

export default AdminDashboard;