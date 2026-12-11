import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createDeadline } from "../../store/slices/deadlineSlice";
import { X, Loader } from "lucide-react";
import { toast } from "react-toastify";

const DeadlinesPage = () => {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    projectTitle: "",
    deadlineDate: "",
  });
  const [selectedProject, setSelectedProject] = useState(null);
  const [query, setQuery] = useState("");

  const dispatch = useDispatch();
  const { projects } = useSelector((state) => state.admin);

  const [viewProjects, setViewProjects] = useState(projects || []);
  
  useEffect(() => {
    setViewProjects(projects || []);
  }, [projects]);

  const projectsRow = useMemo(() => {
    return (viewProjects || []).map((p) => ({
      _id: p._id,
      title: p.title,
      studentName: p.student?.name || "-",
      studentEmail: p.student?.email || "-",
      supervisor: p.supervisor?.name || "-",
      deadline: p.deadline
        ? new Date(p.deadline).toLocaleDateString()
        : "-",
      updatedAt: p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : "-",
      raw: p,
    }));
  }, [viewProjects]);

  const filteredProjects = projectsRow.filter((row) => {
    const matchesSearch =
      (row.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (row.studentName || "").toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedProject) {
      toast.error("Please select a project first");
      return;
    }
    if (!formData.deadlineDate) {
      toast.error("Please select a deadline date");
      return;
    }

    setIsSubmitting(true);
    try {
      const deadlineData = {
        name: selectedProject?.student?.name || "Student",
        dueDate: formData.deadlineDate, // ✅ FIX: use the form's date
        project: selectedProject?._id,
      };

      const updated = await dispatch(
        createDeadline({ id: selectedProject._id, data: deadlineData })
      ).unwrap();

      // Update the local view without reloading everything
      if (updated) {
        setViewProjects((prev) =>
          prev.map((p) =>
            p._id === selectedProject._id ? { ...p, deadline: formData.deadlineDate } : p
          )
        );
      }
      
      setShowModal(false);
      setFormData({ projectTitle: "", deadlineDate: "" });
      setSelectedProject(null);
      setQuery("");
    } catch (err) {
      toast.error(err || "Failed to set deadline");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="card-title">Manage Deadlines</h1>
            <p className="card-subtitle">Create and monitor project deadlines</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary mt-4 md:mt-0"
          >
            Create/Update Deadline
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Search Deadlines
            </label>
            <input
              type="text"
              placeholder="Search by project or student..."
              className="input-field w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Project Deadlines</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {/* ✅ FIX: py-3 instead of py 3 */}
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Project Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Supervisor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Deadline</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Updated</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredProjects.map((row) => (
                <tr key={row._id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-slate-900">{row.studentName}</div>
                      <div className="text-sm text-slate-500">{row.studentEmail}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">{row.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {row.supervisor !== "-" ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                        {row.supervisor}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200">
                        Not Assigned
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">{row.deadline}</td>
                  <td className="px-6 py-4">{row.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredProjects.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              No projects found matching your criteria.
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-slate-800">
                Create or Update Deadline
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Select Project
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Start typing to search projects..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedProject(null);
                    setFormData({ ...formData, projectTitle: e.target.value });
                  }}
                />
                {query && !selectedProject && (
                  <div className="mt-2 border border-slate-200 rounded-lg max-h-56 overflow-y-auto shadow-sm">
                    {(projects || [])
                      .filter((p) => (p.title || "").toLowerCase().includes(query.toLowerCase()))
                      .slice(0, 8)
                      .map((p) => (
                        <button
                          type="button"
                          key={p._id}
                          className="w-full text-left px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition-colors"
                          onClick={() => {
                            setSelectedProject(p);
                            setQuery(p.title);
                            setFormData({
                              ...formData,
                              projectTitle: p.title,
                              deadlineDate: p.deadline ? new Date(p.deadline).toISOString().slice(0, 10) : "",
                            });
                          }}
                        >
                          <div className="text-sm font-medium text-slate-800 truncate">{p.title}</div>
                          <div className="text-xs text-slate-500 truncate">
                            {p.student?.name || "-"} • {p.supervisor?.name || "No Supervisor"}
                          </div>
                        </button>
                      ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Deadline Date
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
                  disabled={!selectedProject}
                  value={formData.deadlineDate}
                  onChange={(e) => setFormData({ ...formData, deadlineDate: e.target.value })}
                  required
                />
              </div>

              {selectedProject && (
                <div className="mt-4 border border-slate-200 rounded-lg p-4 bg-slate-50">
                  <div className="mb-3">
                    <div className="text-sm font-semibold text-slate-900">Project Details</div>
                    <div className="text-sm text-slate-600 mt-1 line-clamp-2">
                      {selectedProject.description || "No description provided."}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-xs text-slate-500 mb-0.5">Status</div>
                      <div className="font-medium text-slate-800 capitalize">{selectedProject.status || "Unknown"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 mb-0.5">Supervisor</div>
                      <div className="font-medium text-slate-800">{selectedProject.supervisor?.name || "Not Assigned"}</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-xs text-slate-500 mb-0.5">Student</div>
                      <div className="font-medium text-slate-800">
                        {selectedProject.student?.name || "-"} ({selectedProject.student?.email || "-"})
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary px-6"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary px-6 flex items-center justify-center gap-2" 
                  disabled={isSubmitting || !selectedProject}
                >
                  {isSubmitting ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Deadline"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeadlinesPage;