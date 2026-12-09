import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X } from "lucide-react";
import { createTeacher } from "../../store/slices/adminSlice";
import { toggleTeacherModal } from "../../store/slices/popupSlice";

const DEPARTMENTS = [
  "BioChemistry",
  "Business Administration",
  "Computer Science",
  "Economics",
  "Geology",
  "Information Technology",
  "International Relations",
  "Law",
  "Political Science",
  "Public Health",
  "Medical Laboratory Science",
  "Nursing Science",
  "Software Engineering",
];

const EXPERTISE = [
  "Artificial Intelligence",
  "Business Admin Expertise",
  "Cloud Computing",
  "Cybersecurity",
  "Database Systems",
  "Data Science",
  "Mobile App Development",
  "Blockchain Technology",
  "Internet of Things",
  "Web Development",
  "Machine Learning",
  "Big Data Analytics",
  "Operating Systems",
  "Software Development",
  "Human-Computer Interaction",
  "Public Health",
  "Public Law",
  "Linguistics",
  "Object Oriented Programming",
  "Geology Explorer",
];

const AddTeacher = () => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.admin);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    password: "",
    expertise: "",
    maxStudents: 10,
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await dispatch(
        createTeacher({
          ...formData,
          maxStudents: Number(formData.maxStudents),
        }),
      ).unwrap();
      setFormData({
        name: "",
        email: "",
        department: "",
        password: "",
        expertise: "",
        maxStudents: 10,
      });
      dispatch(toggleTeacherModal());
    } catch (err) {
      setError(err || "Failed to create lecturer");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-screen overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Add Lecturer</h3>
          <button
            onClick={() => dispatch(toggleTeacherModal())}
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
            <label className="block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              required
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              required
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.email}
              pattern=".+@aul\.edu\.ng$"
              title="Must be an @aul.edu.ng email"
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Department
            </label>
            <select
              required
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
            >
              <option value="" disabled>
                Select department
              </option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Expertise
            </label>
            <select
              required
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.expertise}
              onChange={(e) =>
                setFormData({ ...formData, expertise: e.target.value })
              }
            >
              <option value="" disabled>
                Select expertise
              </option>
              {EXPERTISE.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Max Students
            </label>
            <input
              type="number"
              required
              min={1}
              max={10}
              className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
              value={formData.maxStudents}
              onChange={(e) =>
                setFormData({ ...formData, maxStudents: e.target.value })
              }
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => dispatch(toggleTeacherModal())}
              className="btn-danger"
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Adding..." : "Add Lecturer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTeacher;
