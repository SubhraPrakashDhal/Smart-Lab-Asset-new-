import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaEdit, FaTrash, FaEye } from "react-icons/fa";
import { toast } from "react-toastify";
import { useTheme } from "../../../../theme/ThemeContext";

const FacultyStudents = () => {
  const { isDark } = useTheme();
  const [facultyId, setFacultyId] = useState("");
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    fullName: "",
    email: "",
    branch: "",
    labNo: "",
    mobile: ""
  });

  const [viewData, setViewData] = useState(null);

  // ✅ FETCH
  const fetchStudents = async () => {
    const res = await axios.get("http://localhost:5000/users");

    const studentOnly = res.data.filter(
      (user) => user.role === "student"
    );

    setStudents(studentOnly);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const id = token.split("_")[1];

      if (id && id !== "admin") {
        setFacultyId(id);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error("Parse token failed:", error);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!facultyId) return;

    let isMounted = true;

    const fetchRequests = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/requests?facultyId=${facultyId}`
        );

        if (isMounted) {
          setRequests(Array.isArray(res.data) ? res.data : []);
        }
      } catch (error) {
        console.error("Fetch faculty requests failed:", error);
        if (isMounted) {
          setRequests([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRequests();
    const intervalId = setInterval(fetchRequests, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [facultyId]);

  const getStudentStats = (studentId) => {
    const approvedRequests = requests.filter(
      (request) => request.studentId === studentId && request.status === "approved"
    );

    return approvedRequests.reduce(
      (acc, request) => {
        const taken = Number(request.requestedQuantity || 1);
        const returned = Number(request.returnedQuantity || 0);
        const broken = Number(request.damagedQuantity || 0);

        acc.taken += taken;
        acc.returned += returned;
        acc.broken += broken;
        acc.withStudent += Math.max(0, taken - returned - broken);

        return acc;
      },
      { taken: 0, returned: 0, broken: 0, withStudent: 0 }
    );
  };

  const getStudentEquipmentHistory = (studentId) => {
    return requests
      .filter(
        (request) =>
          request.studentId === studentId && request.status === "approved"
      )
      .sort((a, b) => {
        const firstDate = new Date(
          b.respondedAt || b.requestedAt || 0
        ).getTime();
        const secondDate = new Date(
          a.respondedAt || a.requestedAt || 0
        ).getTime();

        return firstDate - secondDate;
      });
  };

  const formatDateTime = (value) => {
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

  // ✅ INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // ✅ EDIT
  const handleEdit = (item) => {
    setFormData({
      id: item.id,
      fullName: item.fullName,
      email: item.email,
      branch: item.branch,
      labNo: item.labNo || "",
      mobile: item.mobile
    });

    setIsEdit(true);
    setShowModal(true);
  };

  // ✅ UPDATE
  const handleUpdate = async () => {
    try {
      await axios.patch(`http://localhost:5000/users/${formData.id}`, {
        fullName: formData.fullName,
        email: formData.email,
        branch: formData.branch,
        labNo: formData.labNo,
        mobile: formData.mobile
      });

      setStudents((prev) =>
        prev.map((item) =>
          item.id === formData.id
            ? {
                ...item,
                fullName: formData.fullName,
                email: formData.email,
                branch: formData.branch,
                labNo: formData.labNo,
                mobile: formData.mobile
              }
            : item
        )
      );

      closeModal();
      toast.success("Student updated successfully.");
    } catch (error) {
      toast.error("Unable to update student right now.");
    }
  };

  // ✅ DELETE
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/users/${id}`);
      setStudents((prev) => prev.filter((item) => item.id !== id));
      toast.success("Student deleted successfully.");
    } catch (error) {
      toast.error("Unable to delete student right now.");
    }
  };

  // ✅ VIEW
  const handleView = (item) => {
    setViewData(item);
    setShowViewModal(true);
  };

  // ✅ CLOSE
  const closeModal = () => {
    setShowModal(false);
    setIsEdit(false);
    setFormData({
      id: "",
      fullName: "",
      email: "",
      branch: "",
      labNo: "",
      mobile: ""
    });
  };

  // ✅ SEARCH
  const filteredData = students.filter((item) =>
    item.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  const viewedStudentHistory = viewData
    ? getStudentEquipmentHistory(viewData.id)
    : [];

  const modalOverlayClass =
    "fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm";

return (
  <div className={`app-page min-h-screen w-full p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>

    {/* HEADER */}
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="text-2xl font-semibold text-sky-700">Students Data</h1>
    </div>

    {/* 🔥 TOGGLE */}
    <div className="flex gap-3 mb-5">
      <button className="bg-sky-500 text-white px-4 py-1 rounded-full shadow">
        All Students
      </button>
    </div>

    {/* SEARCH */}
    <input
      type="text"
      placeholder="Search students..."
      value={search}
      className="app-input mb-5 w-full rounded-lg px-4 py-2 focus:outline-none sm:w-[300px]"
      onChange={(e) => setSearch(e.target.value)}
    />

    {/* TABLE */}
    <div className="space-y-4 lg:hidden">
      {filteredData.length > 0 ? (
        filteredData.map((item) => {
          const stats = getStudentStats(item.id);

          return (
            <div key={item.id} className="app-card rounded-2xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-sky-700">
                    {item.fullName}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">{item.email}</p>
                </div>
                <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">
                  {item.branch}
                </span>
              </div>

              <div className="mt-4 grid gap-2 text-sm text-gray-500">
                <p>Mobile: {item.mobile}</p>
                <p>
                  Taken: {stats.taken} | Returned: {stats.returned}
                </p>
                <p>
                  Broken: {stats.broken} | With Student: {stats.withStudent}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-100"
                >
                  <FaEdit />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                >
                  <FaTrash />
                  Delete
                </button>

                <button
                  type="button"
                  onClick={() => handleView(item)}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-100"
                >
                  <FaEye />
                  View
                </button>
              </div>
            </div>
          );
        })
      ) : (
        <div className="app-card rounded-2xl px-4 py-6 text-center text-sm text-gray-400">
          No students match your current search.
        </div>
      )}
    </div>

    <div className="hidden lg:block">
      <div className="app-card overflow-x-auto rounded-xl p-4">
        <table className="min-w-[1080px] w-full text-left">
          <thead className="text-gray-500 text-sm">
            <tr>
              <th>SL NO</th>
              <th>NAME</th>
              <th>DEPARTMENT</th>
              <th>MOBILE</th>
              <th>EMAIL</th>
              <th>TAKEN</th>
              <th>RETURNED</th>
              <th>BROKEN</th>
              <th>WITH STUDENT</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item, index) => {
                const stats = getStudentStats(item.id);

                return (
                  <tr key={item.id} className="border-t border-gray-200 text-sm">
                    <td>{index + 1}</td>
                    <td>{item.fullName}</td>
                    <td>{item.branch}</td>
                    <td>{item.mobile}</td>
                    <td>{item.email}</td>
                    <td>{stats.taken}</td>
                    <td>{stats.returned}</td>
                    <td>{stats.broken}</td>
                    <td>{stats.withStudent}</td>

                    <td className="py-3">
                      <div className="flex items-center gap-3 whitespace-nowrap text-gray-600">
                        <button
                          onClick={() => handleEdit(item)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-sky-50 hover:text-sky-600"
                        >
                          <FaEdit />
                        </button>

                        <button
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-red-50 hover:text-red-500"
                        >
                          <FaTrash />
                        </button>

                        <button
                          onClick={() => handleView(item)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-sky-50 hover:text-sky-600"
                        >
                          <FaEye />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="10" className="py-6 text-center text-sm text-gray-400">
                  No students match your current search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>

    {/* ✏ EDIT MODAL */}
    {showModal && (
      <div className={modalOverlayClass} onClick={closeModal}>
        <div
          className="app-card w-full max-w-lg rounded-2xl p-6 shadow-2xl sm:p-7"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-sky-700">Edit Student</h2>
              <p className="mt-1 text-sm text-gray-500">
                Update the student details and save the changes.
              </p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              className="rounded-full px-3 py-1 text-sm text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
            >
              Close
            </button>
          </div>

          <div className="space-y-3">
            {[
              ["fullName", "Full name"],
              ["email", "Email"],
              ["branch", "Branch"],
              ["labNo", "Lab no"],
              ["mobile", "Mobile"],
            ].map(([key, label]) => (
              <input
                key={key}
                name={key}
                value={formData[key]}
                onChange={handleChange}
                placeholder={label}
                className="app-input w-full rounded-xl px-4 py-3"
              />
            ))}
          </div>

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpdate}
              className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-sky-600"
            >
              Update
            </button>
          </div>
        </div>
      </div>
    )}

    {/* 👁 VIEW MODAL */}
    {showViewModal && viewData && (
      <div
        className={`${modalOverlayClass} items-start overflow-y-auto py-6 sm:py-10`}
        onClick={() => setShowViewModal(false)}
      >
        <div
          className="app-card w-full max-w-5xl rounded-2xl p-6 shadow-2xl sm:p-7"
          onClick={(event) => event.stopPropagation()}
        >

          <div className="mb-5 flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-sky-700">
                Equipment History
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {viewData.fullName} and approved equipment activity summary.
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

          <div className="space-y-4">
            {viewedStudentHistory.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-sky-100">
                <table className="min-w-[760px] w-full text-left text-sm">
                  <thead className="bg-sky-50 text-gray-600">
                    <tr>
                      <th className="px-4 py-3">Student Name</th>
                      <th className="px-4 py-3">Equipment</th>
                      <th className="px-4 py-3">Taken</th>
                      <th className="px-4 py-3">Returned</th>
                      <th className="px-4 py-3">Damaged</th>
                      <th className="px-4 py-3">Taken Date</th>
                      <th className="px-4 py-3">Return Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewedStudentHistory.map((request) => (
                      <tr
                        key={request.id}
                        className="border-t border-sky-100 text-gray-700"
                      >
                        <td className="px-4 py-3">
                          {viewData.fullName}
                        </td>
                        <td className="px-4 py-3">
                          {request.equipmentName || "Equipment"}
                        </td>
                        <td className="px-4 py-3">
                          {Number(request.requestedQuantity || 1)}
                        </td>
                        <td className="px-4 py-3">
                          {Number(request.returnedQuantity || 0)}
                        </td>
                        <td className="px-4 py-3">
                          {Number(request.damagedQuantity || 0)}
                        </td>
                        <td className="px-4 py-3">
                          {formatDateTime(
                            request.respondedAt || request.requestedAt
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {formatDateTime(request.returnUpdatedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-sky-200 bg-sky-50 px-4 py-6 text-sm text-gray-500">
                No approved equipment history found for this student.
              </div>
            )}
          </div>

        </div>
      </div>
    )}

  </div>
);
};

export default FacultyStudents;
