import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  acceptRequest,
  getTeacherRequests,
  rejectRequest,
} from "../../store/slices/teacherSlice";
import { FileText, Loader } from "lucide-react";

const PendingRequests = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loadingMap, setLoadingMap] = useState({});
  const dispatch = useDispatch();

  const { list } = useSelector((state) => state.lecturer || {});
  const { authUser } = useSelector((state) => state.auth);

  useEffect(() => {
    if (authUser?._id) {
      dispatch(getTeacherRequests(authUser._id));
    }
  }, [dispatch, authUser?._id]);

  const setLoading = (id, key, value) => {
    setLoadingMap((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), [key]: value },
    }));
  };

  const handleAccept = async (req) => {
    const id = req._id;
    setLoading(id, "accepting", true);
    try {
      await dispatch(acceptRequest(id)).unwrap();
    } catch {
      // toast handled in slice
    } finally {
      setLoading(id, "accepting", false);
    }
  };

  const handleReject = async (req) => {
    const id = req._id;
    setLoading(id, "rejecting", true);
    try {
      await dispatch(rejectRequest(id)).unwrap();
    } catch {
      // toast handled in slice
    } finally {
      setLoading(id, "rejecting", false);
    }
  };

  // ✅ FIX: guard against undefined list
  const filteredRequests = (list || []).filter((request) => {
    const matchedSearch =
      (request?.student?.name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (request?.latestProject?.title || "")     // ✅ FIX: latestProject, not project
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchedStatus =
      filterStatus === "all" || request.status === filterStatus;
    return matchedSearch && matchedStatus;
  });

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Pending Supervision Requests</h1>
          <p className="card-subtitle">
            Review and respond to student supervision requests
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name or project title..."
            className="input-field flex-1"
          />

          <select
            className="input-field sm:w-48"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            {/* ✅ FIX: correct label */}
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredRequests.map((req) => {
          const id = req._id;
          const project = req.latestProject;
          const projectStatus = project?.status?.toLowerCase() || "pending";
          const supervisorAssigned = !!project?.supervisor;
          const canAccept =
            projectStatus === "approved" && !supervisorAssigned;

          // ✅ FIX: bracket notation
          const lm = loadingMap[id] || {};

          let bgClass = "bg-white border-slate-200";
          let statusMessage = null;
          let statusTone = "";

          if (projectStatus === "approved" && supervisorAssigned) {
            bgClass = "bg-blue-50 border-blue-200";
            statusTone = "text-blue-700";
            statusMessage = "Supervisor already assigned to this project";
          } else if (projectStatus === "rejected") {
            bgClass = "bg-red-50 border-red-200";
            statusTone = "text-red-700";
            statusMessage = "Project proposal was rejected";
          } else if (projectStatus === "pending") {
            bgClass = "bg-yellow-50 border-yellow-200";
            statusTone = "text-yellow-700";
            statusMessage = "Awaiting admin approval";
          } else if (projectStatus === "approved") {
            bgClass = "bg-green-50 border-green-200";
            statusTone = "text-green-700";
            statusMessage = "Ready to accept";
          }

          const badgeCls =
            req.status === "pending"
              ? "bg-yellow-100 text-yellow-800"
              : req.status === "accepted"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800";

          return (
            <div
              key={id}
              className={`card border ${bgClass} transition-all`}
            >
              <div className="flex flex-col lg:flex-row justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-slate-800">
                      {req?.student?.name || "Unknown Student"}
                    </h3>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${badgeCls}`}
                    >
                      {req.status}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 mb-2">
                    {req?.student?.email || "No email"}
                  </p>
                  <h4 className="font-medium text-slate-700 mb-2">
                    {project?.title || "No project title"}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Submitted:{" "}
                    {req?.createdAt
                      ? new Date(req.createdAt).toLocaleDateString()
                      : "-"}
                  </p>

                  {statusMessage && (
                    <p className={`mt-3 text-sm font-medium ${statusTone}`}>
                      {statusMessage}
                    </p>
                  )}
                </div>

                {req.status === "pending" && (
                  <div className="flex items-center gap-3">
                    <button
                      className={`px-4 py-2.5 text-sm rounded-lg font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                        canAccept
                          ? "bg-green-600 hover:bg-green-700 text-white"
                          : "bg-gray-300 text-gray-600"
                      }`}
                      disabled={lm.accepting || !canAccept}
                      onClick={() => handleAccept(req)}
                    >
                      {lm.accepting ? (
                        <span className="flex items-center gap-2">
                          <Loader className="w-4 h-4 animate-spin" />
                          Accepting...
                        </span>
                      ) : (
                        "Accept"
                      )}
                    </button>
                    <button
                      className="px-4 py-2.5 text-sm rounded-lg font-medium bg-red-600 hover:bg-red-700 text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={lm.rejecting}
                      onClick={() => handleReject(req)}
                    >
                      {lm.rejecting ? (
                        <span className="flex items-center gap-2">
                          <Loader className="w-4 h-4 animate-spin" />
                          Rejecting...
                        </span>
                      ) : (
                        "Reject"
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filteredRequests.length === 0 && (
          <div className="card text-center py-12">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-800 mb-1">
              No requests found
            </h3>
            <p className="text-slate-500 text-sm">
              No supervision requests match your filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PendingRequests;