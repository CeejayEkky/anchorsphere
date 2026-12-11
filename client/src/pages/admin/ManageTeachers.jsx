import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AddTeacher from "../../components/modal/AddTeacher";
import {
  createTeacher,
  deleteTeacher,
  getAllUsers,
  updateTeacher,
} from "../../store/slices/adminSlice";
import {
  AlertTriangle,
  BadgeCheck,
  Plus,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";
import { toggleTeacherModal } from "../../store/slices/popupSlice";

const ManageTeachers = () => {
  const { users } = useSelector((state) => state.admin);
  const { isCreateTeacherModalOpen } = useSelector((state) => state.popup);
  
  const [showModal, setShowModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredDepartment, setFilteredDepartment] = useState("all");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [teacherToDelete, setTeacherToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    expertise: "",
    maxStudents: 10,
  });

  const dispatch = useDispatch();

  const lecturers = useMemo(() => {
    return (users || []).filter((u) => u.role?.toLowerCase() === "lecturer");
  }, [users]);

  const departments = useMemo(() => {
    const set = new Set(
      (lecturers || []).map((t) => t.department).filter(Boolean)
    );
    return Array.from(set);
  }, [lecturers]);

  const filteredTeachers = lecturers.filter((lect) => {
    const matchedSearch =
      (lect.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lect.email || "").toLowerCase().includes(searchTerm.toLowerCase());

    const matchedFilter =
      filteredDepartment === "all" || lect.department === filteredDepartment;
    return matchedSearch && matchedFilter;
  });

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTeacher(null);
    setFormData({
      name: "",
      email: "",
      department: "",
      expertise: "",
      maxStudents: 10,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingTeacher) {
      dispatch(
        updateTeacher({
          id: editingTeacher._id,
          data: { ...formData, maxStudents: Number(formData.maxStudents) },
        })
      );
    }
    handleCloseModal();
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    
    // ✅ FIX: Check for 'experties' (backend) or 'expertise' (frontend fallback)
    const rawExpertise = teacher.experties || teacher.expertise || "";
    
    setFormData({
      name: teacher.name,
      email: teacher.email,
      department: teacher.department || "",
      expertise: Array.isArray(rawExpertise)
        ? (rawExpertise[0] || "")
        : (rawExpertise || ""),
      maxStudents:
        typeof teacher.maxStudents === "number" ? teacher.maxStudents : 10,
    });
    setShowModal(true);
  };

  const handleDel = (teacher) => {
    setTeacherToDelete(teacher);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (teacherToDelete) {
      dispatch(deleteTeacher(teacherToDelete._id));
      setShowDeleteModal(false);
      setTeacherToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setTeacherToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="card-title">Manage Supervisors</h1>
            <p className="card-subtitle">
              Add, edit and manage supervisors accounts
            </p>
          </div>

          <button
            onClick={() => dispatch(toggleTeacherModal())}
            className="btn-primary mt-3 md:mt-0 flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add New Supervisor</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600">
                Total Supervisors
              </p>
              <p className="text-2xl font-semibold text-slate-800">
                {lecturers.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <BadgeCheck className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600 text-nowrap">
                Assigned Students
              </p>
              <p className="text-2xl font-semibold text-slate-800">
                {lecturers.reduce(
                  (sum, t) => sum + (t.assignedStudents?.length || 0),
                  0
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-amber-100 rounded-lg">
              <TriangleAlert className="w-6 h-6 text-amber-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600">
                Departments
              </p>
              <p className="text-2xl font-semibold text-slate-800">
                {departments.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          {/* ✅ FIX: flex-1, not flex=1 */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Search Supervisors
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or email..."
              className="input-field w-full"
            />
          </div>
          <div className="w-full md:w-48">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Filter Department
            </label>
            <select
              className="input-field w-full"
              value={filteredDepartment}
              onChange={(e) => setFilteredDepartment(e.target.value)}
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option value={dept} key={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Supervisors List</h2>
        </div>
        <div className="overflow-x-auto">
          {filteredTeachers.length > 0 ? (
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Lecturer Info
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Expertise
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Join Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredTeachers.map((teach) => {
                  // ✅ FIX: Check for 'experties' first
                  const displayExpertise = teach.experties || teach.expertise;
                  
                  return (
                    <tr key={teach._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-slate-900">
                            {teach.name}
                          </div>
                          <div className="text-sm text-slate-500">
                            {teach.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">
                          {teach.department || "--"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">
                          {Array.isArray(displayExpertise)
                            ? displayExpertise.join(", ")
                            : displayExpertise || "--"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">
                          {teach.createdAt
                            ? new Date(teach.createdAt).toLocaleDateString()
                            : "--"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleEdit(teach)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDel(teach)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-8 text-slate-500">
              No Supervisors found matching your criteria.
            </div>
          )}
        </div>

        {/* EDIT MODAL */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-slate-900">
                  Edit Lecturer
                </h3>
                <button
                  onClick={handleCloseModal}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.name || ""}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.email || ""}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    value={formData.department || ""}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option value="" disabled>Select Department</option>
                    <option value="BioChemistry">BioChemistry</option>
                    <option value="Business Administration">Business Administration</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Economics">Economics</option>
                    <option value="Geology">Geology</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="International Relations">International Relations</option>
                    <option value="Law">Law</option>
                    <option value="Political Science">Political Science</option>
                    <option value="Public Health">Public Health</option>
                    <option value="Medical Laboratory Science">Medical Laboratory Science</option>
                    <option value="Nursing Science">Nursing Science</option>
                    <option value="Software Engineering">Software Engineering</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Expertise</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    value={formData.expertise || ""}
                    onChange={(e) => setFormData({ ...formData, expertise: e.target.value })}
                  >
                    <option value="" disabled>Select Expertise</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Business Admin Expertise">Business Admin Expertise</option>
                    <option value="Cloud Computing">Cloud Computing</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Database Systems">Database Systems</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Mobile App Development">Mobile App Development</option>
                    <option value="Blockchain Technology">Blockchain Technology</option>
                    <option value="Internet of Things">Internet of Things</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Machine Learning">Machine Learning</option>
                    <option value="Big Data Analytics">Big Data Analytics</option>
                    <option value="Operating Systems">Operating Systems</option>
                    <option value="Software Development">Software Development</option>
                    <option value="Human-Computer Interaction">Human-Computer Interaction</option>
                    <option value="Public Health">Public Health</option>
                    <option value="Public Law">Public Law</option>
                    <option value="Linguistics">Linguistics</option>
                    <option value="Object Oriented Programming">Object Oriented Programming</option>
                    <option value="Geology Explorer">Geology Explorer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Max Students</label>
                  <input
                    type="number"
                    required
                    max={10}
                    min={1}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.maxStudents || "nil"}
                    onChange={(e) => setFormData({ ...formData, maxStudents: e.target.value })}
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200 mt-6">
                  <button type="button" onClick={handleCloseModal} className="btn-danger px-6">
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary px-6">
                    Update Lecturer
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DELETE MODAL */}
        {showDeleteModal && teacherToDelete && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 shadow-xl text-center">
              <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-red-100 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Delete Lecturer
              </h3>
              <p className="text-sm text-slate-500 mb-6">
                Are you sure you want to delete <span className="font-bold text-slate-800">{teacherToDelete.name}</span>? 
                This action cannot be undone!
              </p>
              <div className="flex justify-center space-x-3">
                <button onClick={cancelDelete} className="btn-secondary px-6">
                  Cancel
                </button>
                <button onClick={confirmDelete} className="btn-danger px-6">
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {isCreateTeacherModalOpen && <AddTeacher />}
      </div>
    </div>
  );
};

export default ManageTeachers;