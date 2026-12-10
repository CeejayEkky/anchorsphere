import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Loader } from "lucide-react";
import { submitProjectProposal } from "../../store/slices/studentSlice";
import { fetchDashboardStats } from "../../store/slices/studentSlice";

const SubmitProposal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // Get the loading state directly from your slice if possible, 
  // otherwise we use local state to prevent double clicks
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // THIS STOPS THE PAGE RELOAD
    e.stopPropagation(); // Extra safety

    // Simple validation
    if (formData.title.trim().length < 5) {
      setError("Project title must be at least 5 characters.");
      return;
    }
    if (formData.description.trim().length < 50) {
      setError("Project description must be at least 50 characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. Send to backend and WAIT for the result
      await dispatch(submitProjectProposal(formData)).unwrap();
      
      // 2. Refresh the dashboard stats so the new project shows up
      dispatch(fetchDashboardStats());
      
      // 3. Navigate away safely
      navigate("/student", { replace: true });
      
    } catch (err) {
      // If the backend rejects it (e.g. "You already have a project"), show the error
      setError(err || "Failed to submit proposal. Please try again.");
      setLoading(false); // Only turn off loading on error, because on success we navigate away
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Submit Proposal</h1>
          <p className="card-subtitle">
            Please fill out all sections of your project proposal. Make sure
            to be detailed and clear about your project goals.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div>
            <label className="label">Project Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input w-full"
              placeholder="Enter your project title"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="label">Project Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-y"
              style={{ minHeight: "160px" }}
              placeholder="Provide a detailed description of your project..."
              disabled={loading}
              required
            />
            <p className="text-xs text-slate-500 mt-1">
              {formData.description.length} characters (minimum 50)
            </p>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200">
            <button
              className="btn-primary flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  Submitting...
                </>
              ) : (
                "Submit Proposal"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitProposal;