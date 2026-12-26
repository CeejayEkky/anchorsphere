import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Loader, Eye, EyeOff } from "lucide-react";
import { register } from "../../store/slices/authSlice";
import ar from "../../assets/logzz.jpeg";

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

const ROLE_DOMAINS = {
  Student: "@student.aul.edu.ng",
  Lecturer: "@aul.edu.ng",
};

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isSigningUp, authUser } = useSelector((s) => s.auth);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "Student",
    level: "Postgraduate",
    department: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  useEffect(() => {
    setErrors((prev) => ({ ...prev, email: "" }));
  }, [formData.role]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    else if (formData.name.trim().length < 2)
      newErrors.name = "Name is too short";

    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email is invalid";
    else {
      const expected = ROLE_DOMAINS[formData.role];
      if (expected && !formData.email.toLowerCase().endsWith(expected)) {
        newErrors.email = `Email must end with ${expected}`;
      }
    }

    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 8)
      newErrors.password = "Password must be at least 8 characters";

    if (!formData.confirmPassword)
      newErrors.confirmPassword = "Please confirm your password";
    else if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    if (!formData.department)
      newErrors.department = "Please select a department";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      role: formData.role,
      department: formData.department,
    };
    if (formData.role === "Student") payload.level = formData.level;

    try {
      await dispatch(register(payload)).unwrap();
    } catch (err) {
      setErrors({ general: err || "Registration failed. Please try again." });
    }
  };

  useEffect(() => {
    if (authUser) {
      const dest =
        authUser.role === "Admin"
          ? "/admin"
          : authUser.role === "Lecturer"
            ? "/lecturer"
            : "/student";
      navigate(dest, { replace: true });
    }
  }, [authUser, navigate]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center rounded-full mb-3">
            <img src={ar} className="w-20 h-20" alt="AnchorSphere" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Anchor University <br /> Project Management System
          </h1>
          <p className="text-slate-600 mt-2">Create your account</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {errors.general && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{errors.general}</p>
              </div>
            )}

            <div>
              <label className="label">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`input ${errors.name ? "input-error" : ""}`}
                placeholder="Enter your full name"
                disabled={isSigningUp}
              />
              {errors.name && (
                <p className="text-sm text-red-600 mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`input ${errors.email ? "input-error" : ""}`}
                placeholder={
                  formData.role === "Lecturer"
                    ? "you@aul.edu.ng"
                    : "you@student.aul.edu.ng"
                }
                disabled={isSigningUp}
              />
              {errors.email && (
                <p className="text-sm text-red-600 mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="label">Select Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="input"
                disabled={isSigningUp}
              >
                <option value="Student">Student</option>
                <option value="Lecturer">Lecturer</option>
              </select>
            </div>

            {formData.role === "Student" && (
              <div>
                <label className="label">Level</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  className="input"
                  disabled={isSigningUp}
                >
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Undergraduate">Undergraduate</option>
                </select>
              </div>
            )}

            <div>
              <label className="label">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={`input ${errors.department ? "input-error" : ""}`}
                disabled={isSigningUp}
              >
                <option value="" disabled>
                  Select your department
                </option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {errors.department && (
                <p className="text-sm text-red-600 mt-1">{errors.department}</p>
              )}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`input pr-10 ${errors.password ? "input-error" : ""}`}
                  placeholder="Enter your password"
                  disabled={isSigningUp}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-600 mt-1">{errors.password}</p>
              )}
            </div>

            <div>
              <label className="label">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`input pr-10 ${errors.confirmPassword ? "input-error" : ""}`}
                  placeholder="Confirm your password"
                  disabled={isSigningUp}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                >
                  {showConfirm ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSigningUp}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSigningUp ? (
                <div className="flex justify-center items-center">
                  <Loader className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                  Creating account...
                </div>
              ) : (
                "Create Account"
              )}
            </button>

            <div className="text-center pt-2">
              <p className="text-sm text-slate-600">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-violet-600 hover:text-violet-500 font-medium"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
