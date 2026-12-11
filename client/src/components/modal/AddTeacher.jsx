import { useState } from "react";
import { useDispatch } from "react-redux"; // ✅ Removed useSelector
import { X, Eye, EyeOff, Loader } from "lucide-react";
import { createTeacher } from "../../store/slices/adminSlice";
import { toggleTeacherModal } from "../../store/slices/popupSlice";

const DEPARTMENTS = [
  "BioChemistry", "Business Administration", "Computer Science", "Economics",
  "Geology", "Information Technology", "International Relations", "Law",
  "Political Science", "Public Health", "Medical Laboratory Science",
  "Nursing Science", "Software Engineering",
];

const EXPERTISE = [
  "Artificial Intelligence", "Business Admin Expertise", "Cloud Computing",
  "Cybersecurity", "Database Systems", "Data Science", "Mobile App Development",
  "Blockchain Technology", "Internet of Things", "Web Development",
  "Machine Learning", "Big Data Analytics", "Operating Systems",
  "Software Development", "Human-Computer Interaction",
  "Public Health", "Public Law", "Linguistics",
  "Object Oriented Programming", "Geology Explorer",
];

const AddTeacher = () => {
  const dispatch = useDispatch();
  
  // ✅ FIX: Use local state for submitting so it doesn't inherit the Admin dashboard's loading state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "", email: "", department: "", password: "",
    expertise: "", maxStudents: 10,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true); // ✅ Start loading
    
    try {
      await dispatch(
        createTeacher({
          name: formData.name,
          email: formData.email,
          department: formData.department,
          password: formData.password,
          maxStudents: Number(formData.maxStudents),
          experties: formData.expertise,
        })
      ).unwrap();
      
      setFormData({
        name: "", email: "", department: "", password: "",
        expertise: "", maxStudents: 10,
      });
      dispatch(toggleTeacherModal());
    } catch (err) {
      setError(err || "Failed to create lecturer");
    } finally {
      setIsSubmitting(false); // ✅ Always stop loading
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-xl font-bold text-slate-800">Add Lecturer</h3>
          <button
            onClick={() => dispatch(toggleTeacherModal())}
            className="text-slate-400 hover:text-slate-600 transition-colors"
            disabled={isSubmitting}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text" required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={isSubmitting}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email" required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={isSubmitting}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"} 
                required 
                minLength={8}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                disabled={isSubmitting}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
            <select
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              disabled={isSubmitting}
            >
              <option value="" disabled>Select department</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Expertise</label>
            <select
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.expertise}
              onChange={(e) => setFormData({ ...formData, expertise: e.target.value })}
              disabled={isSubmitting}
            >
              <option value="" disabled>Select expertise</option>
              {EXPERTISE.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Max Students</label>
            <input
              type="number" required min={1} max={10}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.maxStudents}
              onChange={(e) => setFormData({ ...formData, maxStudents: e.target.value })}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200 mt-6">
            <button
              type="button"
              onClick={() => dispatch(toggleTeacherModal())}
              className="btn-danger flex-1 py-2"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary flex-1 py-2 flex items-center justify-center gap-2" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Lecturer"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTeacher;