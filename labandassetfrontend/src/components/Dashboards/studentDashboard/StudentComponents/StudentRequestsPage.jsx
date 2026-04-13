import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaCheckCircle, FaClipboardList, FaClock, FaTimesCircle } from "react-icons/fa";
import { useTheme } from "../../../../theme/ThemeContext";

const StudentRequestsPage = () => {
  const { isDark } = useTheme();
  const [studentId, setStudentId] = useState("");
  const [requests, setRequests] = useState([]);
  const [facultyMap, setFacultyMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const id = token.split("_")[1];

      if (id) {
        setStudentId(id);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error("Parse token failed:", error);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchRequests = async () => {
      if (!studentId) return;

      try {
        const [requestRes, userRes] = await Promise.all([
          axios.get(`http://localhost:5000/requests?studentId=${studentId}`),
          axios.get("http://localhost:5000/users"),
        ]);

        const facultyUsers = userRes.data.filter(
          (user) => user.role === "faculty"
        );
        const nextFacultyMap = facultyUsers.reduce((acc, faculty) => {
          acc[faculty.id] = faculty;
          return acc;
        }, {});

        const sortedRequests = [...requestRes.data].sort(
          (a, b) =>
            new Date(b.requestedAt || 0).getTime() -
            new Date(a.requestedAt || 0).getTime()
        );

        setFacultyMap(nextFacultyMap);
        setRequests(sortedRequests);
      } catch (error) {
        console.error("Fetch student requests failed:", error);
        setFacultyMap({});
        setRequests([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [studentId]);

  const totalRequests = requests.length;
  const approvedRequests = requests.filter(
    (request) => request.status === "approved"
  ).length;
  const pendingRequests = requests.filter(
    (request) => request.status === "pending"
  ).length;
  const rejectedRequests = requests.filter(
    (request) => request.status === "rejected"
  ).length;

  const formatDate = (value) => {
    if (!value) return "Not available";

    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClasses = (status) => {
    if (status === "approved") {
      return "bg-emerald-100 text-emerald-700";
    }

    if (status === "rejected") {
      return "bg-rose-100 text-rose-700";
    }

    return "bg-amber-100 text-amber-700";
  };

  const getFacultyDetails = (facultyId) => {
    const faculty = facultyMap[facultyId];

    return {
      name: faculty?.name || "Faculty not available",
      branch: faculty?.branch || faculty?.department || "Branch not available",
    };
  };

  const stats = [
    {
      title: "Total Requests",
      value: totalRequests,
      key: "all",
      icon: <FaClipboardList size={18} />,
      wrapperClass: "bg-purple-100 text-purple-600",
    },
    {
      title: "Approved",
      value: approvedRequests,
      key: "approved",
      icon: <FaCheckCircle size={18} />,
      wrapperClass: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Pending",
      value: pendingRequests,
      key: "pending",
      icon: <FaClock size={18} />,
      wrapperClass: "bg-amber-100 text-amber-600",
    },
    {
      title: "Rejected",
      value: rejectedRequests,
      key: "rejected",
      icon: <FaTimesCircle size={18} />,
      wrapperClass: "bg-rose-100 text-rose-600",
    },
  ];

  const filteredRequests = requests.filter((request) => {
    if (activeFilter === "all") return true;

    return request.status === activeFilter;
  });

  const getEmptyMessage = () => {
    if (activeFilter === "approved") {
      return "No approved products yet";
    }

    if (activeFilter === "rejected") {
      return "No rejected products yet";
    }

    if (activeFilter === "pending") {
      return "No pending products right now";
    }

    return "No requests submitted yet";
  };

  const getFilterHeading = () => {
    if (activeFilter === "all") {
      return "All Requested Products";
    }

    return `${
      activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)
    } Products`;
  };

  if (loading) {
    return (
      <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
        <div className="app-card rounded-2xl p-6">
          <p className="text-purple-700 font-medium">Loading your requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-12 h-12 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center shadow">
          <FaClipboardList size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-[#7C3AED]">My Requests</h1>
          <p className="text-sm text-gray-500">
            Track all the equipment requests you have submitted
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {stats.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setActiveFilter(item.key)}
            className={`app-card rounded-2xl p-5 text-left transition ${
              activeFilter === item.key
                ? "border-[#7C3AED] ring-2 ring-purple-200"
                : "border-purple-100 hover:border-purple-300"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-500">{item.title}</p>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.wrapperClass}`}>
                {item.icon}
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-800">{item.value}</h2>
          </button>
        ))}
      </div>

      {requests.length === 0 ? (
        <div className="app-card rounded-2xl border-purple-100 p-8 text-center">
          <h3 className="text-lg font-semibold text-[#7C3AED] mb-2">
            No requests submitted yet
          </h3>
          <p className="text-sm text-gray-500">
            When you request equipment from the equipment list, it will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#7C3AED]">
              {getFilterHeading()}
            </h2>
            <p className="text-sm text-gray-500">
              Showing {filteredRequests.length} product
              {filteredRequests.length === 1 ? "" : "s"}
            </p>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="app-card rounded-2xl border-purple-100 p-8 text-center">
              <h3 className="text-lg font-semibold text-[#7C3AED] mb-2">
                {getEmptyMessage()}
              </h3>
              <p className="text-sm text-gray-500">
                Select another box to view requests in a different status.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filteredRequests.map((request) => {
            const faculty = getFacultyDetails(request.facultyId);

            return (
              <div
                key={request.id}
                className="app-card rounded-2xl border-purple-100 p-5"
              >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                    Equipment
                  </p>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {request.equipmentName || "Equipment"}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Requested on {formatDate(request.requestedAt)}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusClasses(
                    request.status
                  )}`}
                >
                  {request.status || "pending"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-purple-50 rounded-xl p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">
                    Faculty
                  </p>
                  <p className="font-medium text-gray-800">{faculty.name}</p>
                  <p className="text-sm text-gray-600 mt-1">{faculty.branch}</p>
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">
                    Contact Used
                  </p>
                  <p className="text-sm text-gray-700">
                    {request.studentEmail || "Email not available"}
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    {request.studentMobile || "Mobile not available"}
                  </p>
                </div>
                </div>
              </div>
            );
          })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentRequestsPage;
