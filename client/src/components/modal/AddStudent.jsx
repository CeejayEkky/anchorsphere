import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Eye, EyeOff } from "lucide-react";
import { createStudent, getAllUsers } from "../../store/slices/adminSlice";
import { toggleStudentModal } from "../../store/slices/popupSlice";

const DEPARTMENTS = [
  "BioChemistry", "Business Administration", "Computer Science", "Economics",
  "Geology", "Information Technology", "International Relations", "Law",
  "Political Science", "Public Health", "Medical Laboratory Science",
  "Nursing Science", "Software Engineering",
];

const AddStudent = () => {
  const dispatch = useDispatch();
  const { users } = useSelector((s) => s.admin);

  const [formData, setFormData] = useState({
    name: "", email: "", department: "", password: "",
    level: "Postgraduate", supervisor: "",
  });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!users?.length) dispatch(getAllUsers());
  }, [dispatch, users?.length]);

  const lecturers = (users || []).filter((u) => u.role?.toLowerCase() === "lecturer");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.level === "Undergraduate" && !formData.supervisor) {
      setError("Please select a supervisor for the undergraduate student.");
      return;
    }

    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      department: formData.department,
      level: formData.level,
    };
    if (formData.level === "Undergraduate") payload.supervisor = formData.supervisor;

    try {
      await dispatch(createStudent(payload)).unwrap();
      setFormData({ name: "", email: "", department: "", password: "", level: "Postgraduate", supervisor: "" });
      dispatch(toggleStudentModal());
    } catch (err) {
      setError(err || "Failed to create student");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Add Student</h3>
          <button
            onClick={() => dispatch(toggleStudentModal())}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name</label>
            <input
              type="text" required
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email" required
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required minLength={8}
                className="input-field w-full p-1 border-b border-slate-600 focus:outline-none pr-10"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute inset-y-0 right-0 flex items-center pr-2 text-slate-500 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Department</label>
            <select
              required
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
            >
              <option value="" disabled>Select department</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Level</label>
            <select
              required
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.level}
              onChange={(e) => setFormData({ ...formData, level: e.target.value, supervisor: "" })}
            >
              <option value="Postgraduate">Postgraduate</option>
              <option value="Undergraduate">Undergraduate</option>
            </select>
          </div>

          {formData.level === "Undergraduate" && (
            <div>
              <label className="block text-sm font-medium text-slate-700">Assign Supervisor</label>
              <select
                required
                className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
                value={formData.supervisor}
                onChange={(e) => setFormData({ ...formData, supervisor: e.target.value })}
              >
                <option value="" disabled>Select supervisor</option>
                {lecturers.map((t) => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => dispatch(toggleStudentModal())}
              className="btn-danger"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Student
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStudent;