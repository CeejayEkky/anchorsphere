import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllSupervisors,
  fetchProject,
  getSupervisor,
  requestSupervisor,
} from "../../store/slices/studentSlice";
import { X, Mail, GraduationCap, UserCircle2 } from "lucide-react";

// Simple avatar using initials — no image file needed, never 404s
const InitialsAvatar = ({ name, size = "md" }) => {
  const initials =
    name
      ?.split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  const sizeClass = size === "lg" ? "w-20 h-20 text-2xl" : "w-12 h-12 text-sm";

  return (
    <div
      className={`${sizeClass} bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-md shrink-0`}
    >
      {initials}
    </div>
  );
};

const SupervisorPage = () => {
  const dispatch = useDispatch();
  const { authUser } = useSelector((state) => state.auth);
  const { project, supervisors, supervisor } = useSelector(
    (state) => state.student
  );

  const [showReqModal, setShowReqModal] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [selectedSupervisor, setSelectedSupervisor] = useState(null);

  useEffect(() => {
    dispatch(fetchProject());
    dispatch(getSupervisor());
    dispatch(fetchAllSupervisors());
  }, [dispatch]);

  const hasSupervisor = useMemo(
    () => !!(supervisor && supervisor._id),
    [supervisor]
  );
  const hasProject = useMemo(() => !!(project && project._id), [project]);

  // Helper — works whether the field is `experties` (backend) or `expertise`
  const getExpertise = (user) => {
    const field = user?.experties ?? user?.expertise;
    if (Array.isArray(field)) return field.filter(Boolean).join(", ");
    return field || "-";
  };

  const formatDeadline = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "-";
    const day = date.getDate();
    const j = day % 10;
    const k = day % 100;
    const suffix =
      j === 1 && k !== 11 ? "st"
      : j === 2 && k !== 12 ? "nd"
      : j === 3 && k !== 13 ? "rd"
      : "th";
    const month = date.toLocaleString("en-US", { month: "long" });
    return `${day}${suffix} ${month} ${date.getFullYear()}`;
  };

  const openRequestModal = (sup) => {
    setSelectedSupervisor(sup);
    setShowReqModal(true);
  };

  const closeRequestModal = () => {
    setShowReqModal(false);
    setSelectedSupervisor(null);
    setRequestMessage("");
  };

  const submitRequest = () => {
    if (!selectedSupervisor) return;
    const message =
      requestMessage.trim() ||
      `${authUser?.name || "Student"} has requested ${
        selectedSupervisor.name
      } to be their supervisor.`;

    dispatch(
      requestSupervisor({ teacherId: selectedSupervisor._id, message })
    ).then((res) => {
      if (res.type === "student/requestSupervisor/fulfilled") {
        closeRequestModal();
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Current Supervisor */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h1 className="card-title">Current Supervisor</h1>
          {hasSupervisor && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Assigned
            </span>
          )}
        </div>

        {hasSupervisor ? (
          <div className="p-4 flex items-start gap-6">
            <InitialsAvatar name={supervisor?.name} size="lg" />
            <div className="flex-1 space-y-4">
              <div>
                <h3 className="text-2xl font-bold text-slate-800">
                  {supervisor?.name || "-"}
                </h3>
                <p className="text-lg text-slate-600">
                  {supervisor?.department || "-"}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide flex items-center gap-1">
                    <Mail className="w-3 h-3" /> Email
                  </label>
                  <p className="text-slate-800 font-medium mt-1">
                    {supervisor?.email || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide flex items-center gap-1">
                    <GraduationCap className="w-3 h-3" /> Expertise
                  </label>
                  <p className="text-slate-800 font-medium mt-1">
                    {getExpertise(supervisor)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center">
            <UserCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 text-lg">
              Supervisor not assigned yet.
            </p>
          </div>
        )}
      </div>

      {/* Project Details — only when a project EXISTS */}
      {hasProject && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Project Details</h2>
          </div>
          <div className="space-y-6 p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Project Title
                  </label>
                  <p className="text-lg font-semibold text-slate-800 mt-1">
                    {project?.title || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Status
                  </label>
                  <div className="mt-1">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full font-medium capitalize text-sm ${
                        project?.status === "approved"
                          ? "bg-green-100 text-green-800"
                          : project?.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : project?.status === "rejected"
                          ? "bg-red-100 text-red-800"
                          : project?.status === "completed"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {project?.status || "Unknown"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Deadline
                  </label>
                  <p className="text-lg font-semibold text-slate-800 mt-1">
                    {project?.deadline
                      ? formatDeadline(project.deadline)
                      : "No deadline set"}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Created
                  </label>
                  <p className="text-lg font-semibold text-slate-800 mt-1">
                    {project?.createdAt
                      ? formatDeadline(project.createdAt)
                      : "Unknown"}
                  </p>
                </div>
              </div>
            </div>

            {project?.description && (
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                  Description
                </label>
                <p className="text-slate-700 mt-2 leading-relaxed">
                  {project.description}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* No project yet */}
      {!hasProject && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Project Required</h2>
          </div>
          <div className="p-6 text-center">
            <p className="text-slate-600 text-lg">
              You haven't submitted any project proposal yet, so you cannot
              request a supervisor.
            </p>
          </div>
        </div>
      )}

      {/* Available Supervisors */}
      {hasProject && !hasSupervisor && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Available Supervisors</h2>
            <p className="card-subtitle">
              Browse and request supervision from available faculty members.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {(supervisors || []).length === 0 && (
              <p className="col-span-full text-center text-slate-500 py-8">
                No supervisors available at the moment.
              </p>
            )}
            {(supervisors || []).map((sup) => (
              <div
                key={sup._id}
                className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 mb-3">
                  <InitialsAvatar name={sup.name} />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-slate-800 truncate">
                      {sup.name}
                    </h4>
                    <p className="text-sm text-slate-600 truncate">
                      {sup.department || "-"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 mb-4 text-sm">
                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                      Email
                    </label>
                    <p className="text-slate-700 break-all">
                      {sup.email || "-"}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                      Expertise
                    </label>
                    <p className="text-slate-700">{getExpertise(sup)}</p>
                  </div>
                </div>

                <button
                  onClick={() => openRequestModal(sup)}
                  className="btn-primary w-full"
                >
                  Request Supervisor
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Request Modal */}
      {showReqModal && selectedSupervisor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-800">
                  Request Supervision
                </h3>
                <button
                  className="text-slate-400 hover:text-slate-600"
                  onClick={closeRequestModal}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-md flex items-center gap-3">
                  <InitialsAvatar name={selectedSupervisor?.name} />
                  <div>
                    <p className="font-medium text-slate-800">
                      {selectedSupervisor?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {selectedSupervisor?.department}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Message to Supervisor
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                    style={{ minHeight: "120px" }}
                    required
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    placeholder="Introduce yourself and explain why you'd like this lecturer to supervise your project..."
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                  <button onClick={closeRequestModal} className="btn-outline">
                    Cancel
                  </button>
                  <button
                    className="btn-primary"
                    onClick={submitRequest}
                    disabled={!requestMessage.trim()}
                  >
                    Send Request
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupervisorPage;