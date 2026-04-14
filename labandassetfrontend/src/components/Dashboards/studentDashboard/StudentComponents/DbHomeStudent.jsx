import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Pie } from "react-chartjs-2";
import {
  FaCheckCircle,
  FaClipboardList,
  FaExclamationTriangle,
  FaHourglassHalf,
  FaUndoAlt,
} from "react-icons/fa";
import { useTheme } from "../../../../theme/ThemeContext";
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const getRequestNumbers = (request) => {
  const requestedQuantity = Math.max(1, Number(request?.requestedQuantity || 1));
  const returnedQuantity = Math.max(0, Number(request?.returnedQuantity || 0));
  const damagedQuantity = Math.max(0, Number(request?.damagedQuantity || 0));

  return {
    requestedQuantity,
    returnedQuantity,
    damagedQuantity,
    withStudentQuantity: Math.max(
      0,
      requestedQuantity - returnedQuantity - damagedQuantity
    ),
  };
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-IN", {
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

const getActivityMeta = (request) => {
  if (request.returnUpdatedAt) {
    return {
      label: "Updated",
      value: request.returnUpdatedAt,
    };
  }

  if (request.respondedAt) {
    return {
      label: "Responded",
      value: request.respondedAt,
    };
  }

  return {
    label: "Requested",
    value: request.requestedAt,
  };
};

const DbHomeStudent = () => {
  const { isDark } = useTheme();
  const [student, setStudent] = useState(null);
  const [requests, setRequests] = useState([]);
  const [facultyById, setFacultyById] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    const id = token.split("_")[1];

    if (!id) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        const [usersRes, requestsRes] = await Promise.all([
          axios.get("http://localhost:5000/users"),
          axios.get(`http://localhost:5000/requests?studentId=${id}`),
        ]);

        if (!isMounted) return;

        const users = Array.isArray(usersRes.data) ? usersRes.data : [];
        const studentUser = users.find((user) => user.id === id) || null;
        const nextFacultyById = users
          .filter((user) => user.role === "faculty")
          .reduce((acc, faculty) => {
            acc[faculty.id] = faculty;
            return acc;
          }, {});
        const studentRequests = Array.isArray(requestsRes.data)
          ? [...requestsRes.data].sort(
              (a, b) =>
                new Date(
                  b.returnUpdatedAt || b.respondedAt || b.requestedAt || 0
                ).getTime() -
                new Date(
                  a.returnUpdatedAt || a.respondedAt || a.requestedAt || 0
                ).getTime()
            )
          : [];

        setStudent(studentUser);
        setFacultyById(nextFacultyById);
        setRequests(studentRequests);
      } catch (error) {
        console.error("Fetch student dashboard failed:", error);

        if (!isMounted) return;

        setStudent(null);
        setFacultyById({});
        setRequests([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const totals = requests.reduce(
    (acc, request) => {
      const {
        requestedQuantity,
        returnedQuantity,
        damagedQuantity,
        withStudentQuantity,
      } = getRequestNumbers(request);

      if (request.status === "pending") {
        acc.pendingRequests += 1;
        acc.pendingQuantity += requestedQuantity;
      }

      if (request.status === "approved") {
        acc.approvedRequests += 1;
        acc.approvedQuantity += withStudentQuantity;
      }

      if (request.status === "rejected") {
        acc.rejectedRequests += 1;
      }

      acc.returnedQuantity += returnedQuantity;
      acc.damagedQuantity += damagedQuantity;

      return acc;
    },
    {
      approvedRequests: 0,
      pendingRequests: 0,
      rejectedRequests: 0,
      approvedQuantity: 0,
      pendingQuantity: 0,
      returnedQuantity: 0,
      damagedQuantity: 0,
    }
  );

  const stats = [
    {
      title: "Branch",
      value: student?.branch || "Not assigned",
    },
    {
      title: "Mobile",
      value: student?.mobile || "Not available",
    },
    {
      title: "Total Requests",
      value: requests.length,
    },
  ];

  const summaryCards = [
    {
      title: "Approved Units",
      value: totals.approvedQuantity,
      helper: `${totals.approvedRequests} approved request${
        totals.approvedRequests === 1 ? "" : "s"
      }`,
      icon: <FaCheckCircle size={18} />,
      iconClass: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Pending Units",
      value: totals.pendingQuantity,
      helper: `${totals.pendingRequests} pending request${
        totals.pendingRequests === 1 ? "" : "s"
      }`,
      icon: <FaHourglassHalf size={18} />,
      iconClass: "bg-amber-100 text-amber-600",
    },
    {
      title: "Returned Units",
      value: totals.returnedQuantity,
      helper: "Total quantity returned so far",
      icon: <FaUndoAlt size={18} />,
      iconClass: "bg-sky-100 text-sky-600",
    },
    {
      title: "Damaged Units",
      value: totals.damagedQuantity,
      helper: "Items marked damaged in returns",
      icon: <FaExclamationTriangle size={18} />,
      iconClass: "bg-rose-100 text-rose-600",
    },
  ];

  const pieValues = [
    totals.approvedQuantity,
    totals.pendingQuantity,
    totals.damagedQuantity,
    totals.returnedQuantity,
  ];

  const hasPieData = pieValues.some((value) => value > 0);

  const pieData = {
    labels: ["Approved", "Pending", "Damaged", "Returned"],
    datasets: [
      {
        data: hasPieData ? pieValues : [1, 1, 1, 1],
        backgroundColor: hasPieData
          ? ["#22c55e", "#f59e0b", "#ef4444", "#0ea5e9"]
          : ["#d1d5db", "#e5e7eb", "#d1d5db", "#e5e7eb"],
        borderWidth: 0,
      },
    ],
  };

  const pieOptions = {
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: isDark ? "#e5e7eb" : "#374151",
          padding: 16,
        },
      },
    },
  };

  const recentActivity = requests.slice(0, 5);

  if (loading) {
    return (
      <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
        <div className="app-card rounded-2xl p-6">
          <p className="font-medium text-[#7C3AED]">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
      <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-500 p-6 text-white shadow sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            Hi, {student?.fullName || student?.name || "Student"}!
          </h2>
          <p className="text-sm opacity-90">
            Track your equipment requests, returns, and recent activity from one place.
          </p>
        </div>

        <img
          src="https://cdn-icons-png.flaticon.com/512/3135/3135755.png"
          className="w-20"
          alt="Student dashboard"
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => (
          <div key={item.title} className="app-card rounded-xl p-5">
            <h4 className="text-sm text-gray-500">{item.title}</h4>
            <h2 className="text-xl font-bold">{item.value}</h2>
          </div>
        ))}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="app-card rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-gray-700">Request Summary</h3>
              <p className="text-sm text-gray-500">
                Live snapshot of your approved, pending, returned, and damaged equipment flow.
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-100 text-[#7C3AED]">
              <FaClipboardList size={18} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {summaryCards.map((item) => (
              <motion.div
                key={item.title}
                whileHover={{ y: -4 }}
                className="app-card-soft rounded-2xl border border-sky-100 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm text-gray-500">{item.title}</p>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconClass}`}>
                    {item.icon}
                  </div>
                </div>
                <h4 className="text-3xl font-bold text-gray-800">{item.value}</h4>
                <p className="mt-2 text-sm text-gray-500">{item.helper}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="app-card rounded-2xl p-5">
          <h3 className="mb-1 font-semibold text-gray-700">Request Status Pie Chart</h3>
          <p className="mb-4 text-sm text-gray-500">
            Approved and pending show current quantities, while returned and damaged show processed quantities.
          </p>

          <div className="mx-auto max-w-[260px]">
            <Pie data={pieData} options={pieOptions} />
          </div>

          {!hasPieData ? (
            <p className="mt-4 text-center text-sm text-gray-500">
              No request activity yet. Your chart will update after you start requesting equipment.
            </p>
          ) : null}
        </div>
      </div>

      <div className="app-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-gray-700">Recent Activity</h3>
            <p className="text-sm text-gray-500">
              Your latest equipment requests and return updates.
            </p>
          </div>
          <p className="text-sm text-gray-500">
            {recentActivity.length} recent item{recentActivity.length === 1 ? "" : "s"}
          </p>
        </div>

        {recentActivity.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sky-200 p-8 text-center">
            <p className="font-medium text-[#7C3AED]">No recent activity yet</p>
            <p className="mt-2 text-sm text-gray-500">
              When you request or return equipment, the latest updates will appear here.
            </p>
          </div>
        ) : (
          <ul className="space-y-3 text-sm text-gray-600">
            {recentActivity.map((request) => {
              const faculty = facultyById[request.facultyId];
              const facultyName = faculty?.name || faculty?.fullName || "Faculty";
              const activityMeta = getActivityMeta(request);
              const { requestedQuantity, returnedQuantity, damagedQuantity } =
                getRequestNumbers(request);

              return (
                <li key={request.id} className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-gray-800">
                      {request.equipmentName || "Equipment"}
                    </span>
                    <span className="text-gray-500">from {facultyName}</span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getStatusClasses(
                        request.status
                      )}`}
                    >
                      {request.status || "pending"}
                    </span>
                  </div>
                  <p className="mt-1 text-gray-500">
                    Requested: {requestedQuantity}
                    {returnedQuantity || damagedQuantity
                      ? ` | Returned: ${returnedQuantity} | Damaged: ${damagedQuantity}`
                      : ""}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {activityMeta.label} on {formatDate(activityMeta.value)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default DbHomeStudent;
