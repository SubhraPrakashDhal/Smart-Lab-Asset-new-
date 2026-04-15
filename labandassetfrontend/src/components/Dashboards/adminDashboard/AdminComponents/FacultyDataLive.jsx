import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaEdit, FaEye, FaEyeSlash, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTheme } from "../../../../theme/ThemeContext";
import { MdOutlineAddTask } from "react-icons/md";
import { IoAdd } from "react-icons/io5";

const getFacultyName = (item) => item?.name || item?.fullName || "";
const getFacultyDepartment = (item) =>
  item?.department || item?.branch || "";

const initialFormData = {
  id: "",
  name: "",
  email: "",
  department: "",
  password: "",
  labNo: "",
  mobile: "",
  status: "approved",
};

const FacultyDataLive = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [allUsers, setAllUsers] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [pendingFacultyCount, setPendingFacultyCount] = useState(0);
  const [equipmentCountByFaculty, setEquipmentCountByFaculty] = useState({});
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState(initialFormData);

  const fetchFaculty = async () => {
    try {
      const [usersRes, equipmentsRes] = await Promise.all([
        axios.get("http://localhost:5000/users"),
        axios.get("http://localhost:5000/equipments"),
      ]);

      const allUsersList = Array.isArray(usersRes.data) ? usersRes.data : [];
      const facultyOnly = allUsersList.filter(
        (user) =>
          user.role === "faculty" &&
          user.status !== "pending" &&
          user.status !== "rejected"
      );
      const pendingFaculty = allUsersList.filter(
        (user) => user.role === "faculty" && user.status === "pending"
      );
      const nextEquipmentCountByFaculty = Array.isArray(equipmentsRes.data)
        ? equipmentsRes.data.reduce((acc, equipment) => {
            if (equipment?.facultyId) {
              acc[equipment.facultyId] = (acc[equipment.facultyId] || 0) + 1;
            }

            return acc;
          }, {})
        : {};

      setAllUsers(allUsersList);
      setFaculty(facultyOnly);
      setPendingFacultyCount(pendingFaculty.length);
      setEquipmentCountByFaculty(nextEquipmentCountByFaculty);
    } catch (error) {
      console.error("Fetch faculty failed:", error);
      setAllUsers([]);
      setFaculty([]);
      setPendingFacultyCount(0);
      setEquipmentCountByFaculty({});
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const buildFacultyPayload = () => {
    const normalizedName = formData.name.trim();
    const normalizedEmail = formData.email.trim().toLowerCase();
    const normalizedDepartment = formData.department.trim();
    const normalizedLabNo = formData.labNo.trim();
    const normalizedMobile = formData.mobile.replace(/\D/g, "");
    const normalizedPassword = formData.password.trim();

    return {
      ...formData,
      name: normalizedName,
      fullName: normalizedName,
      email: normalizedEmail,
      department: normalizedDepartment,
      branch: normalizedDepartment,
      labNo: normalizedLabNo,
      mobile: normalizedMobile,
      password: normalizedPassword,
      role: "faculty",
      status: formData.status || "approved",
    };
  };

  const validateFacultyForm = () => {
    const normalizedName = formData.name.trim();
    const normalizedEmail = formData.email.trim().toLowerCase();
    const normalizedDepartment = formData.department.trim();
    const normalizedLabNo = formData.labNo.trim();
    const normalizedMobile = formData.mobile.replace(/\D/g, "");
    const normalizedPassword = formData.password.trim();

    if (
      !normalizedName ||
      !normalizedEmail ||
      !normalizedDepartment ||
      !normalizedLabNo ||
      !normalizedMobile ||
      !normalizedPassword
    ) {
      toast.error("Fill all faculty fields before saving.");
      return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      toast.error("Enter a valid email address.");
      return false;
    }

    if (!/^\d{10}$/.test(normalizedMobile)) {
      toast.error("Mobile number must be exactly 10 digits.");
      return false;
    }

    if (!/^[6-9]/.test(normalizedMobile)) {
      toast.error("Mobile number must start with 6, 7, 8, or 9.");
      return false;
    }

    const emailExists = allUsers.some(
      (user) =>
        String(user.email || "").toLowerCase() === normalizedEmail &&
        user.id !== formData.id
    );

    if (emailExists) {
      toast.error("This email is already used by another user.");
      return false;
    }

    return true;
  };

  const handleAddFaculty = async () => {
    if (!validateFacultyForm()) return;

    await axios.post("http://localhost:5000/users", buildFacultyPayload());
    closeModal();
    fetchFaculty();
    toast.success("Faculty added successfully.");
  };

  const handleEdit = (item) => {
    setFormData({
      id: item.id || "",
      name: getFacultyName(item),
      email: item.email || "",
      department: getFacultyDepartment(item),
      password: item.password || "",
      labNo: item.labNo || "",
      mobile: item.mobile || "",
      status: item.status || "approved",
    });

    setIsEdit(true);
    setShowModal(true);
  };

  const handleUpdate = async () => {
    if (!validateFacultyForm()) return;

    await axios.put(
      `http://localhost:5000/users/${formData.id}`,
      buildFacultyPayload()
    );

    closeModal();
    fetchFaculty();
    toast.success("Faculty updated successfully.");
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this faculty?"
    );

    if (!confirmDelete) return;

    await axios.delete(`http://localhost:5000/users/${id}`);
    fetchFaculty();
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEdit(false);
    setShowPassword(false);
    setFormData(initialFormData);
  };

  const openAddModal = () => {
    setFormData(initialFormData);
    setShowPassword(false);
    setIsEdit(false);
    setShowModal(true);
  };

  const departmentOptions = [
    ...new Set(
      faculty.map((item) => getFacultyDepartment(item)).filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b));

  const filteredData = faculty.filter((item) => {
    const facultyName = getFacultyName(item).toLowerCase();
    const email = (item.email || "").toLowerCase();
    const facultyDepartment = getFacultyDepartment(item);
    const searchValue = search.trim().toLowerCase();

    const matchesSearch =
      !searchValue ||
      facultyName.includes(searchValue) ||
      email.includes(searchValue);

    const matchesDepartment =
      departmentFilter === "all" || facultyDepartment === departmentFilter;

    return matchesSearch && matchesDepartment;
  });

  const getEquipmentCount = (facultyId) => equipmentCountByFaculty[facultyId] || 0;
  const modalOverlayClass =
    "fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm";

  return (
    <div className={`app-page min-h-screen w-full p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold">Faculty Data</h1>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin-dashboard/faculty-requests")}
            className="relative rounded-lg bg-amber-500 px-4 py-2 flex items-center gap-2 font-medium text-white transition hover:bg-amber-600"
          >
            <MdOutlineAddTask size={20} /> Requests
            {pendingFacultyCount > 0 ? (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-semibold text-white shadow-md">
                {pendingFacultyCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="rounded-lg flex items-center gap-1 bg-purple-500 px-4 py-2 text-white"
          >
            <IoAdd size={20} /> Add Faculty
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row">
        <input
          type="text"
          value={search}
          placeholder="Search faculty by name or email..."
          className="app-input w-full rounded-lg px-4 py-2 md:w-[320px]"
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="app-input w-full rounded-lg px-4 py-2 md:w-[240px]"
        >
          <option value="all">All Departments</option>
          {departmentOptions.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4 lg:hidden">
        {filteredData.length > 0 ? (
          filteredData.map((item) => (
            <div key={item.id} className="app-card rounded-2xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">
                    {getFacultyName(item) || "-"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">{item.email || "-"}</p>
                </div>
                <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                  {getEquipmentCount(item.id)} products
                </span>
              </div>

              <div className="mt-4 grid gap-2 text-sm text-gray-500">
                <p>Department: {getFacultyDepartment(item) || "-"}</p>
                <p>Lab: {item.labNo || "-"}</p>
                <p>Mobile: {item.mobile || "-"}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-100"
                >
                  <FaEdit size={14} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                >
                  <FaTrash size={14} />
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="app-card rounded-2xl px-4 py-6 text-center text-sm text-gray-400">
            No faculty data found for the selected search or department.
          </div>
        )}
      </div>

      <div className="hidden lg:block">
        <div className="app-card overflow-x-auto rounded-xl p-4">
          <table className="min-w-[900px] w-full text-left">
            <thead className="text-sm text-gray-400">
              <tr>
                <th>SL NO</th>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>DEPARTMENT</th>
                <th>LAB</th>
                <th>MOBILE</th>
                <th>PRODUCTS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((item, index) => (
                  <tr key={item.id} className="border-t border-gray-700 text-sm">
                    <td>{index + 1}</td>
                    <td>{getFacultyName(item) || "-"}</td>
                    <td>{item.email || "-"}</td>
                    <td>{getFacultyDepartment(item) || "-"}</td>
                    <td>{item.labNo || "-"}</td>
                    <td>{item.mobile || "-"}</td>
                    <td>{getEquipmentCount(item.id)}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <button onClick={() => handleEdit(item)}>
                          <FaEdit size={14} />
                        </button>

                        <button onClick={() => handleDelete(item.id)}>
                          <FaTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="py-6 text-center text-sm text-gray-400">
                    No faculty data found for the selected search or department.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className={modalOverlayClass}>
          <div className="app-card w-full max-w-[400px] space-y-3 rounded-xl p-6">
            <h2>{isEdit ? "Edit Faculty" : "Add Faculty"}</h2>

            {[
              "name",
              "email",
              "password",
              "department",
              "labNo",
              "mobile",
            ].map((key) =>
              key === "password" ? (
                <div key={key} className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name={key}
                    value={formData[key]}
                    placeholder={key}
                    onChange={handleChange}
                    className="app-input w-full rounded p-2 pr-10"
                  />

                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 cursor-pointer text-gray-400"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
              ) : (
                <input
                  key={key}
                  type={key === "email" ? "email" : "text"}
                  name={key}
                  value={formData[key]}
                  placeholder={key}
                  onChange={
                    key === "mobile"
                      ? (e) =>
                          setFormData((prev) => ({
                            ...prev,
                            mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                          }))
                      : handleChange
                  }
                  className="app-input w-full rounded p-2"
                />
              )
            )}

            <div className="flex justify-between">
              <button onClick={closeModal}>Cancel</button>

              <button
                onClick={isEdit ? handleUpdate : handleAddFaculty}
                className="rounded bg-purple-500 px-3 py-1"
              >
                {isEdit ? "Update" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyDataLive;
