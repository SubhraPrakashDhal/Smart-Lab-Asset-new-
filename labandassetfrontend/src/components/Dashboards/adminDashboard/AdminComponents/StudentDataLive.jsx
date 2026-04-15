import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaEdit, FaEye, FaEyeSlash, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import { useTheme } from "../../../../theme/ThemeContext";

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStudentName = (student) => student?.fullName || student?.name || "";
const getStudentBranch = (student) => student?.branch || student?.department || "";
const getFacultyName = (faculty) => faculty?.name || faculty?.fullName || "";

const initialFormData = {
  id: "",
  fullName: "",
  email: "",
  mobile: "",
  branch: "",
  password: "",
};

const StudentDataLive = () => {
  const { isDark } = useTheme();
  const [allUsers, setAllUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [facultyById, setFacultyById] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("all");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    let isMounted = true;

    const fetchStudentData = async () => {
      try {
        const [usersRes, requestsRes, equipmentsRes] = await Promise.all([
          axios.get("http://localhost:5000/users"),
          axios.get("http://localhost:5000/requests"),
          axios.get("http://localhost:5000/equipments"),
        ]);

        if (!isMounted) return;

        const users = Array.isArray(usersRes.data) ? usersRes.data : [];
        const allRequests = Array.isArray(requestsRes.data) ? requestsRes.data : [];
        const allEquipments = Array.isArray(equipmentsRes.data)
          ? equipmentsRes.data
          : [];

        const studentUsers = users.filter((user) => user.role === "student");
        const facultyUsers = users.filter((user) => user.role === "faculty");
        const nextFacultyById = facultyUsers.reduce((acc, faculty) => {
          acc[faculty.id] = faculty;
          return acc;
        }, {});

        setAllUsers(users);
        setStudents(studentUsers);
        setRequests(allRequests);
        setEquipments(allEquipments);
        setFacultyById(nextFacultyById);
      } catch (error) {
        console.error("Fetch admin student data failed:", error);

        if (!isMounted) return;

        setStudents([]);
        setRequests([]);
        setEquipments([]);
        setFacultyById({});
        setAllUsers([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchStudentData();
    const intervalId = setInterval(fetchStudentData, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const getRequestNumbers = (request) => {
    const requestedQuantity = Math.max(
      1,
      Number(request?.requestedQuantity || 1)
    );
    const returnedQuantity = Math.max(
      0,
      Number(request?.returnedQuantity || 0)
    );
    const damagedQuantity = Math.max(
      0,
      Number(request?.damagedQuantity || 0)
    );

    return {
      requestedQuantity,
      returnedQuantity,
      damagedQuantity,
    };
  };

  const getEquipmentStockFromRequests = (equipmentTotal, requestList) => {
    const totals = requestList
      .filter((request) => request.status === "approved")
      .reduce(
        (acc, request) => {
          const {
            requestedQuantity,
            returnedQuantity,
            damagedQuantity,
          } = getRequestNumbers(request);

          acc.taken += Math.max(
            0,
            requestedQuantity - returnedQuantity - damagedQuantity
          );
          acc.damaged += damagedQuantity;

          return acc;
        },
        { taken: 0, damaged: 0 }
      );

    return {
      available: Math.max(
        0,
        Number(equipmentTotal || 0) - totals.taken - totals.damaged
      ),
      taken: totals.taken,
      damaged: totals.damaged,
    };
  };

  const syncAllEquipmentInventories = async (nextRequests, nextEquipments) => {
    const equipmentsToSync = Array.isArray(nextEquipments) ? nextEquipments : [];

    await Promise.all(
      equipmentsToSync.map(async (equipment) => {
        const nextStock = getEquipmentStockFromRequests(
          Number(equipment.total || 0),
          nextRequests.filter((request) => request.equipmentId === equipment.id)
        );

        const currentAvailable = Number(equipment.available || 0);
        const currentTaken = Number(equipment.taken || 0);
        const currentDamaged = Number(equipment.damaged || 0);

        if (
          currentAvailable !== nextStock.available ||
          currentTaken !== nextStock.taken ||
          currentDamaged !== nextStock.damaged
        ) {
          await axios.patch(`http://localhost:5000/equipments/${equipment.id}`, {
            available: nextStock.available,
            taken: nextStock.taken,
            damaged: nextStock.damaged,
          });
        }
      })
    );
  };

  const getStudentStats = (studentId) => {
    const studentRequests = requests.filter(
      (request) => request.studentId === studentId
    );

    return studentRequests.reduce(
      (acc, request) => {
        if (request.status === "approved") {
          acc.approved += 1;
          acc.taken += Number(request.requestedQuantity || 1);
        }

        if (request.status === "rejected") {
          acc.rejected += 1;
        }

        acc.damaged += Number(request.damagedQuantity || 0);

        return acc;
      },
      { approved: 0, rejected: 0, damaged: 0, taken: 0 }
    );
  };

  const getStudentHistory = (studentId) => {
    return requests
      .filter((request) => request.studentId === studentId)
      .sort((a, b) => {
        const firstDate = new Date(
          b.returnUpdatedAt || b.respondedAt || b.requestedAt || 0
        ).getTime();
        const secondDate = new Date(
          a.returnUpdatedAt || a.respondedAt || a.requestedAt || 0
        ).getTime();

        return firstDate - secondDate;
      });
  };

  const branchOptions = [
    ...new Set(students.map((student) => getStudentBranch(student)).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b));

  const filteredStudents = students.filter((student) => {
    const searchValue = search.trim().toLowerCase();
    const name = getStudentName(student).toLowerCase();
    const email = String(student.email || "").toLowerCase();
    const mobile = String(student.mobile || "").toLowerCase();
    const branch = getStudentBranch(student);

    const matchesSearch =
      !searchValue ||
      name.includes(searchValue) ||
      email.includes(searchValue) ||
      mobile.includes(searchValue);

    const matchesBranch =
      branchFilter === "all" || branch === branchFilter;

    return matchesSearch && matchesBranch;
  });

  const openAddModal = () => {
    setFormData(initialFormData);
    setShowPassword(false);
    setIsEditMode(false);
    setShowEditModal(true);
  };

  const handleEdit = (student) => {
    setFormData({
      id: student.id || "",
      fullName: getStudentName(student),
      email: student.email || "",
      mobile: student.mobile || "",
      branch: getStudentBranch(student),
      password: student.password || "",
    });
    setShowPassword(false);
    setIsEditMode(true);
    setShowEditModal(true);
  };

  const validateStudentForm = () => {
    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const mobile = formData.mobile.replace(/\D/g, "");
    const branch = formData.branch.trim();

    if (!fullName || !email || !mobile || !branch || !formData.password) {
      toast.error("Fill all student fields before saving.");
      return null;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      toast.error("Enter a valid email address.");
      return null;
    }

    if (!/^\d{10}$/.test(mobile)) {
      toast.error("Mobile number must be exactly 10 digits.");
      return null;
    }

    const emailExists = allUsers.some(
      (user) =>
        String(user.email || "").toLowerCase() === email &&
        user.id !== formData.id
    );

    if (emailExists) {
      toast.error("This email is already used by another user.");
      return null;
    }

    return {
      fullName,
      email,
      mobile,
      branch,
      password: formData.password,
    };
  };

  const handleAddStudent = async () => {
    const validatedData = validateStudentForm();

    if (!validatedData) return;

    try {
      const newStudent = {
        id: `student_${Date.now()}`,
        fullName: validatedData.fullName,
        name: validatedData.fullName,
        email: validatedData.email,
        mobile: validatedData.mobile,
        password: validatedData.password,
        branch: validatedData.branch,
        department: validatedData.branch,
        role: "student",
        agreeTerms: true,
      };

      const res = await axios.post("http://localhost:5000/users", newStudent);
      const createdStudent = res.data || newStudent;

      setAllUsers((prev) => [...prev, createdStudent]);
      setStudents((prev) => [...prev, createdStudent]);
      setShowEditModal(false);
      setFormData(initialFormData);
      setShowPassword(false);
      toast.success("Student added successfully.");
    } catch (error) {
      toast.error("Unable to add student right now.");
    }
  };

  const handleUpdate = async () => {
    const validatedData = validateStudentForm();

    if (!validatedData) return;

    try {
      const updatedFields = {
        fullName: validatedData.fullName,
        name: validatedData.fullName,
        email: validatedData.email,
        mobile: validatedData.mobile,
        branch: validatedData.branch,
        department: validatedData.branch,
        password: validatedData.password,
      };

      await axios.patch(
        `http://localhost:5000/users/${formData.id}`,
        updatedFields
      );

      const studentRequests = requests.filter(
        (request) => request.studentId === formData.id
      );

      await Promise.all(
        studentRequests.map((request) =>
          axios.patch(`http://localhost:5000/requests/${request.id}`, {
            studentName: updatedFields.fullName,
            studentEmail: updatedFields.email,
            studentBranch: updatedFields.branch,
          })
        )
      );

      setStudents((prev) =>
        prev.map((student) =>
          student.id === formData.id
            ? {
                ...student,
                ...updatedFields,
              }
            : student
        )
      );

      setAllUsers((prev) =>
        prev.map((user) =>
          user.id === formData.id
            ? {
                ...user,
                ...updatedFields,
              }
            : user
        )
      );

      setRequests((prev) =>
        prev.map((request) =>
          request.studentId === formData.id
            ? {
                ...request,
                studentName: updatedFields.fullName,
                studentEmail: updatedFields.email,
                studentBranch: updatedFields.branch,
              }
            : request
        )
      );

      if (selectedStudent?.id === formData.id) {
        setSelectedStudent((prev) =>
          prev
            ? {
                ...prev,
                ...updatedFields,
              }
            : prev
        );
      }

      setShowEditModal(false);
      setFormData(initialFormData);
      setShowPassword(false);
      toast.success("Student updated successfully.");
    } catch (error) {
      toast.error("Unable to update student right now.");
    }
  };

  const handleDelete = async (student) => {
    const confirmDelete = window.confirm(
      `Delete ${getStudentName(student)} and all linked request data?`
    );

    if (!confirmDelete) return;

    try {
      const studentRequests = requests.filter(
        (request) => request.studentId === student.id
      );

      await Promise.all(
        studentRequests.map((request) =>
          axios.delete(`http://localhost:5000/requests/${request.id}`)
        )
      );

      await axios.delete(`http://localhost:5000/users/${student.id}`);

      const nextStudents = students.filter((item) => item.id !== student.id);
      const nextRequests = requests.filter(
        (request) => request.studentId !== student.id
      );

      await syncAllEquipmentInventories(nextRequests, equipments);

      setStudents(nextStudents);
      setRequests(nextRequests);
      setAllUsers((prev) => prev.filter((user) => user.id !== student.id));

      if (selectedStudent?.id === student.id) {
        setSelectedStudent(null);
        setShowViewModal(false);
      }

      toast.success("Student and linked request data deleted successfully.");
    } catch (error) {
      toast.error("Unable to delete this student right now.");
    }
  };

  const openViewModal = (student) => {
    setSelectedStudent(student);
    setShowViewModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setIsEditMode(false);
    setFormData(initialFormData);
    setShowPassword(false);
  };

  const modalOverlayClass =
    "fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm";

  if (loading) {
    return (
      <div className={`app-page min-h-screen w-full p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
        <div className="app-card rounded-2xl p-6">
          <p>Loading students...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-page min-h-screen w-full p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Student Data</h1>
          <p className="mt-1 text-sm text-slate-300">
            Manage student profiles, passwords, requests, and damage history.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="rounded-lg bg-purple-500 px-4 py-2 font-medium text-white"
        >
          + Add Student
        </button>
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or mobile..."
          className="app-input w-full rounded-lg px-4 py-2 md:w-[320px]"
        />

        <select
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
          className="app-input w-full rounded-lg px-4 py-2 md:w-[220px]"
        >
          <option value="all">All Branches</option>
          {branchOptions.map((branch) => (
            <option key={branch} value={branch}>
              {branch}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4 lg:hidden">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student) => {
            const stats = getStudentStats(student.id);

            return (
              <div key={student.id} className="app-card rounded-2xl p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">
                      {getStudentName(student) || "-"}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {student.email || "-"}
                    </p>
                  </div>
                  <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                    {getStudentBranch(student) || "-"}
                  </span>
                </div>

                <div className="mt-4 grid gap-2 text-sm text-gray-500">
                  <p>Mobile: {student.mobile || "-"}</p>
                  <p>
                    Taken: {stats.taken} | Approved: {stats.approved}
                  </p>
                  <p>
                    Rejected: {stats.rejected} | Damaged: {stats.damaged}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openViewModal(student)}
                    className="inline-flex items-center gap-2 rounded-xl bg-purple-50 px-4 py-2 text-sm font-medium text-purple-700 transition hover:bg-purple-100"
                  >
                    <FaEye size={14} />
                    View
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEdit(student)}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-100"
                  >
                    <FaEdit size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(student)}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                  >
                    <FaTrash size={14} />
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="app-card rounded-2xl px-4 py-6 text-center text-sm text-gray-400">
            No students found for the current search or branch filter.
          </div>
        )}
      </div>

      <div className="hidden lg:block">
        <div className="app-card overflow-x-auto rounded-xl p-4">
          <table className="min-w-[1080px] w-full text-left">
            <thead className="text-sm text-gray-400">
              <tr>
                <th>SL NO</th>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>MOBILE NO</th>
                <th>BRANCH</th>
                <th>TAKEN</th>
                <th>APPROVED</th>
                <th>REJECTED</th>
                <th>DAMAGED</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, index) => {
                  const stats = getStudentStats(student.id);

                  return (
                    <tr
                      key={student.id}
                      className="border-t border-gray-700 text-sm"
                    >
                      <td>{index + 1}</td>
                      <td>{getStudentName(student) || "-"}</td>
                      <td>{student.email || "-"}</td>
                      <td>{student.mobile || "-"}</td>
                      <td>{getStudentBranch(student) || "-"}</td>
                      <td>{stats.taken}</td>
                      <td>{stats.approved}</td>
                      <td>{stats.rejected}</td>
                      <td>{stats.damaged}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-3 whitespace-nowrap">
                          <button
                            onClick={() => openViewModal(student)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-purple-50 hover:text-purple-600"
                          >
                            <FaEye size={14} />
                          </button>

                          <button
                            onClick={() => handleEdit(student)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-sky-50 hover:text-sky-600"
                          >
                            <FaEdit size={14} />
                          </button>

                          <button
                            onClick={() => handleDelete(student)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-red-50 hover:text-red-500"
                          >
                            <FaTrash size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="10" className="py-6 text-center text-sm text-gray-400">
                    No students found for the current search or branch filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showEditModal ? (
        <div className={modalOverlayClass} onClick={closeEditModal}>
          <div
            className="app-card w-full max-w-lg rounded-2xl p-6 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">
                  {isEditMode ? "Edit Student" : "Add Student"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Manage student profile details and account access from one place.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-full px-3 py-1 text-sm text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
              >
                Close
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Full name"
                className="app-input w-full rounded-xl px-4 py-3"
              />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                className="app-input w-full rounded-xl px-4 py-3"
              />

              <input
                type="text"
                name="mobile"
                value={formData.mobile}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                  }))
                }
                placeholder="Mobile number"
                className="app-input w-full rounded-xl px-4 py-3"
              />

              <input
                type="text"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                placeholder="Branch"
                className="app-input w-full rounded-xl px-4 py-3"
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  className="app-input w-full rounded-xl px-4 py-3 pr-10"
                />

                <span
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-3 cursor-pointer text-gray-400"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={isEditMode ? handleUpdate : handleAddStudent}
                className="rounded-xl bg-purple-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-purple-600"
              >
                {isEditMode ? "Update" : "Add"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showViewModal && selectedStudent ? (
        <div
          className={`${modalOverlayClass} items-start overflow-y-auto py-6 sm:py-10`}
          onClick={() => setShowViewModal(false)}
        >
          <div
            className="app-card w-full max-w-6xl rounded-2xl p-6 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  {getStudentName(selectedStudent) || "Student"} History
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Product taken, damaged, faculty details, and taken/return dates.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowViewModal(false)}
                className="self-start rounded-full px-3 py-1 text-sm text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
              >
                Close
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-[760px] w-full text-left">
                <thead className="text-sm text-gray-400">
                  <tr>
                    <th className="pb-3">PRODUCT</th>
                    <th className="pb-3">STATUS</th>
                    <th className="pb-3">TAKEN QTY</th>
                    <th className="pb-3">RETURNED</th>
                    <th className="pb-3">DAMAGED</th>
                    <th className="pb-3">TAKEN BY</th>
                    <th className="pb-3">TAKEN DATE</th>
                    <th className="pb-3">RETURN DATE</th>
                  </tr>
                </thead>

                <tbody>
                  {getStudentHistory(selectedStudent.id).length > 0 ? (
                    getStudentHistory(selectedStudent.id).map((request) => {
                      const { requestedQuantity, returnedQuantity, damagedQuantity } =
                        getRequestNumbers(request);
                      const faculty = facultyById[request.facultyId];

                      return (
                        <tr
                          key={request.id}
                          className="border-t border-gray-700 text-sm"
                        >
                          <td className="py-3">
                            {request.equipmentName || "Equipment"}
                          </td>
                          <td className="py-3 capitalize">
                            {request.status || "unknown"}
                          </td>
                          <td className="py-3">{requestedQuantity}</td>
                          <td className="py-3">{returnedQuantity}</td>
                          <td className="py-3">{damagedQuantity}</td>
                          <td className="py-3">
                            {getFacultyName(faculty) || request.facultyId || "-"}
                          </td>
                          <td className="py-3">
                            {formatDate(request.respondedAt || request.requestedAt)}
                          </td>
                          <td className="py-3">
                            {formatDate(request.returnUpdatedAt)}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="8"
                        className="py-6 text-center text-sm text-gray-400"
                      >
                        No request history found for this student.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default StudentDataLive;
