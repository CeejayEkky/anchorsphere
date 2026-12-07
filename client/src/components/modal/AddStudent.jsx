import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { createStudent } from "../../store/slices/adminSlice";
import { toggleStudentModal } from "../../store/slices/popupSlice";
import { X } from "lucide-react";

const AddStudent = () => {

  const dispatch = useDispatch()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    password: "",
  });

  const hCreateStudent = (e) => {
    e.preventDefault()
    dispatch(createStudent(formData))
    setFormData({ name: "", email: "", department: "", password: ""})
    dispatch(toggleStudentModal())
  }

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-slate-900">
              {"Add Student"}
            </h3>
            <button
              onClick={() => dispatch(toggleStudentModal())}
              className="text-slate-400 hover:to-slate-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={hCreateStudent} className="space-y-4">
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
                className="input-field w-full p-1 border-b border-slate-600 focus:outline-none"
                required
                value={formData.department}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
              >
                <option value="BioChemistry">BioChemistry</option>
                <option value="Business Administration">
                  Business Administration
                </option>
                <option value="Computer Science">Computer Science</option>
                <option value="Economics">Economics</option>
                <option value="Geology">Geology</option>
                <option value="Information Technology">
                  Information Technology
                </option>
                <option value="International Relations">
                  International Relations
                </option>
                <option value="Law">
                  Law
                </option>
                <option value="Political Science">Political Science</option>

                <option value="Public Health">Public Health</option>

                <option value="Medical Laboratory Science">
                  Medical Laboratory Science
                </option>
                <option value="Nursing Science">Nursing Science</option>

                <option value="Software Engineering">
                  Software Engineering
                </option>
              </select>

              
            </div>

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
    </>
  );
};

export default AddStudent;
