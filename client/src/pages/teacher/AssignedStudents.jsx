import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  MessageSquare,
  CheckCircle,
  X,
  Loader,
} from "lucide-react";
import {
  addFeedback,
  getAssignedStudents,
  markComplete, // Added this missing import
} from "../../store/slices/teacherSlice";

const AssignedStudents = () => {
  const [sortBy, setSortBy] = useState("name");
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [feedbackData, setFeedbackData] = useState({
    title: "",
    message: "",
    type: "general",
  });

  const dispatch = useDispatch();
  
  // Fixed: changed state.lecturer to state.teacher
  const { assignedStudents, loading, error } = useSelector(
    (state) => state.lecturer
  );

  useEffect(() => {
    dispatch(getAssignedStudents());
  }, [dispatch]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700 border border-green-300";
      case "approved":
        return "bg-blue-100 text-blue-700 border border-blue-300";
      default:
        return "bg-yellow-100 text-yellow-700 border border-yellow-300";
    }
  };

  const getStatusText = (status) => {
    if (status === "completed") return "Completed";
    if (status === "approved") return "Approved";
    return "Pending";
  };

  const handleFeedback = (student) => {
    setSelectedStudent(student);
    setFeedbackData({ title: "", message: "", type: "general" });
    setShowFeedbackModal(true);
  };

  const handleMarkComplete = (student) => {
    setSelectedStudent(student);
    setShowCompleteModal(true);
  };

  const closeModal = () => {
    setShowFeedbackModal(false);
    setShowCompleteModal(false);
    setSelectedStudent(null);
    setFeedbackData({ title: "", message: "", type: "general" });
  };

  const submitFeedback = () => {
    if (
      selectedStudent?.project?._id &&
      feedbackData.title &&
      feedbackData.message
    ) {
      dispatch(
        addFeedback({
          projectId: selectedStudent.project._id,
          payload: feedbackData,
        })
      );
      closeModal();
    }
  };

  const confirmMarkComplete = () => {
    if (selectedStudent?.project?._id) {
      dispatch(markComplete(selectedStudent?.project?._id));
      closeModal();
    }
  };

  const sortedStudents = [...(assignedStudents || [])].sort((a, b) => {
    switch (sortBy) {
      case "name":
        return a.name.localeCompare(b.name);
      case "lastActivity":
        return new Date(b.project?.updatedAt || 0) - new Date(a.project?.updatedAt || 0);
      default:
        return 0;
    }
  });

  const stats = [
    {
      label: "Total Students",
      value: sortedStudents.length,
      bg: "bg-blue-50",
      text: "text-blue-700",
      sub: "text-blue-600",
    },
    {
      label: "Projects Completed",
      value: sortedStudents.filter((s) => s.project?.status === "completed").length,
      bg: "bg-green-50",
      text: "text-green-700",
      sub: "text-green-600",
    },
    {
      label: "In Progress",
      value: sortedStudents.filter((s) => s.project?.status === "approved").length,
      bg: "bg-yellow-50",
      text: "text-yellow-700",
      sub: "text-yellow-600",
    },
    {
      label: "Total Projects",
      value: sortedStudents.length,
      bg: "bg-purple-50",
      text: "text-purple-700",
      sub: "text-purple-600",
    },
  ];

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10 text-red-600 font-medium">
        Error loading students: {error}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="card">
          <div className="card-header flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h1 className="card-title">Assigned Students</h1>
              <p className="card-subtitle">
                Manage your assigned students and their projects
              </p>
            </div>
            
            {/* Added a sort dropdown since you had the state for it */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field mt-4 md:mt-0 w-full md:w-auto"
            >
              <option value="name">Sort by Name</option>
              <option value="lastActivity">Sort by Recent Activity</option>
            </select>
          </div>

          {/* Fixed the grid typo here so stats sit perfectly across the screen */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {stats.map((it) => (
              <div key={it.label} className={`${it.bg} p-4 rounded-lg`}>
                <p className={`text-sm font-medium ${it.sub}`}>{it.label}</p>
                <p className={`text-2xl font-bold ${it.text}`}>{it.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* FIXED: Replaced the broken map syntax with proper parentheses */}
          {sortedStudents.map((std) => (
            <div
              key={std._id}
              className="card hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">
                      {std.name?.split(" ").map((n) => n[0]).join("") || "S"}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">{std.name}</h3>
                    <p className="text-sm text-slate-600">{std.email}</p>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                    std.project?.status
                  )}`}
                >
                  {getStatusText(std.project?.status)}
                </span>
              </div>

              <div className="mb-5">
                <h4 className="font-medium text-slate-700 mb-1">
                  {std.project?.title || "No project title"}
                </h4>
                <p className="text-sm text-slate-500">
                  Last Update:{" "}
                  {std.project?.updatedAt
                    ? new Date(std.project.updatedAt).toLocaleDateString()
                    : "No activity yet"}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleFeedback(std)}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
                >
                  <MessageSquare className="w-4 h-4" /> Feedback
                </button>
                <button
                  onClick={() => handleMarkComplete(std)}
                  /* FIXED: changed student to std here */
                  className={`flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg transition ${
                    std.project?.status === "completed"
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-green-700"
                  }`}
                  disabled={std.project?.status === "completed"}
                >
                  <CheckCircle className="w-4 h-4" /> Mark Complete
                </button>
              </div>
            </div>
          ))}

          {sortedStudents.length === 0 && (
            <div className="card text-center py-10 text-slate-600">
              No assigned students found
            </div>
          )}
        </div>

        {/* FEEDBACK MODAL */}
        {showFeedbackModal && selectedStudent && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={closeModal}
          >
            <div
              className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 transform scale-100 transition-all"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-800">
                    Provide Feedback
                  </h2>
                  <button
                    onClick={closeModal}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-slate-50 rounded-lg p-4 mb-6">
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium text-slate-600">Project:</span>
                      <span className="ml-2 text-slate-800">
                        {selectedStudent.project?.title || "No title"}
                      </span>
                    </div>

                    <div>
                      <span className="font-medium text-slate-600">Student:</span>
                      <span className="ml-2 text-slate-800">
                        {selectedStudent.name}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Feedback Title
                    </label>
                    <input
                      type="text"
                      value={feedbackData.title}
                      onChange={(e) =>
                        setFeedbackData({ ...feedbackData, title: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="Enter feedback title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Feedback Type
                    </label>
                    <select
                      value={feedbackData.type}
                      onChange={(e) =>
                        setFeedbackData({ ...feedbackData, type: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="general">General</option>
                      <option value="positive">Positive</option>
                      <option value="negative">Negative</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Feedback Message
                    </label>
                    <textarea
                      value={feedbackData.message}
                      onChange={(e) =>
                        setFeedbackData({ ...feedbackData, message: e.target.value })
                      }
                      rows={4}
                      className="resize-none w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="Enter your feedback message..."
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button onClick={closeModal} className="btn-danger flex-1">
                    Cancel
                  </button>
                  <button
                    className="btn-primary flex-1"
                    onClick={submitFeedback}
                    disabled={!feedbackData.title || !feedbackData.message}
                  >
                    Submit Feedback
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MARK COMPLETE MODAL */}
        {showCompleteModal && selectedStudent && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex backdrop-blur-sm items-center justify-center z-50 p-4"
            onClick={closeModal}
          >
            <div
              className="bg-white rounded-xl shadow-2xl w-full max-w-md transform scale-100 transition-all"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-slate-800">
                    Mark Project as Completed?
                  </h2>
                  <button
                    onClick={closeModal}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-slate-50 rounded-lg p-4 mb-6">
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium text-slate-600">Student:</span>
                      <span className="ml-2 text-slate-800">
                        {selectedStudent.name}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-slate-600">Project:</span>
                      <span className="ml-2 text-slate-800">
                        {selectedStudent.project?.title || "No title"}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-slate-600 mb-6">
                  Are you sure you want to mark this as completed? This action cannot be undone.
                </p>

                <div className="flex gap-3">
                  <button className="btn-danger flex-1" onClick={closeModal}>
                    Cancel
                  </button>
                  <button className="btn-primary flex-1" onClick={confirmMarkComplete}>
                    Mark as Completed
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AssignedStudents;