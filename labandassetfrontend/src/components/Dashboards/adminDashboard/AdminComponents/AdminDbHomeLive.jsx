import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Bar, Doughnut } from "react-chartjs-2";
import { FaBell, FaBox, FaUserTie, FaUsers } from "react-icons/fa";
import { useTheme } from "../../../../theme/ThemeContext";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

const chartPalette = [
  "#22d3ee",
  "#818cf8",
  "#fb7185",
  "#f59e0b",
  "#34d399",
  "#f472b6",
];

const doughnutColors = ["#6366f1", "#22d3ee", "#ec4899"];

const getFacultyDepartment = (faculty) =>
  faculty?.department || faculty?.branch || "Unknown";

const getStudentName = (request) =>
  request.studentName || request.studentEmail || "Student";

const getStatusColor = (status) => {
  if (status === "approved") return "text-emerald-400";
  if (status === "rejected") return "text-rose-400";
  if (status === "pending") return "text-amber-400";
  return "text-slate-300";
};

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

const AdminDbHomeLive = () => {
  const { isDark } = useTheme();
  const [users, setUsers] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCompactLayout, setIsCompactLayout] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        const [usersRes, equipmentsRes, requestsRes] = await Promise.all([
          axios.get("http://localhost:5000/users"),
          axios.get("http://localhost:5000/equipments"),
          axios.get("http://localhost:5000/requests"),
        ]);

        if (!isMounted) return;

        setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
        setEquipments(Array.isArray(equipmentsRes.data) ? equipmentsRes.data : []);
        setRequests(Array.isArray(requestsRes.data) ? requestsRes.data : []);
      } catch (error) {
        console.error("Admin dashboard fetch failed:", error);

        if (!isMounted) return;

        setUsers([]);
        setEquipments([]);
        setRequests([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();
    const intervalId = setInterval(fetchDashboardData, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const syncLayout = (event) => {
      setIsCompactLayout(event.matches);
    };

    syncLayout(mediaQuery);

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", syncLayout);
    } else {
      mediaQuery.addListener(syncLayout);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", syncLayout);
      } else {
        mediaQuery.removeListener(syncLayout);
      }
    };
  }, []);

  const students = users.filter((user) => user.role === "student");
  const faculty = users.filter((user) => user.role === "faculty");
  const facultyById = faculty.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {});

  const totalAssets = equipments.reduce(
    (acc, item) => acc + Number(item.total || 0),
    0
  );

  const activeRequests = requests.filter(
    (request) => request.status === "pending"
  ).length;

  const stats = [
    {
      title: "Registered Students",
      value: students.length,
      icon: <FaUsers />,
      color: "from-cyan-500 to-sky-500",
    },
    {
      title: "Total Faculty",
      value: faculty.length,
      icon: <FaUserTie />,
      color: "from-fuchsia-500 to-violet-500",
    },
    {
      title: "Total Assets",
      value: totalAssets,
      icon: <FaBox />,
      color: "from-indigo-500 to-blue-500",
    },
    {
      title: "Active Requests",
      value: activeRequests,
      icon: <FaBell />,
      color: "from-amber-500 to-orange-500",
    },
  ];

  const demandMap = requests.reduce((acc, request) => {
    const equipmentName = request.equipmentName || "Equipment";
    const department = getFacultyDepartment(facultyById[request.facultyId]);
    const key = `${equipmentName}__${department}`;

    if (!acc[key]) {
      acc[key] = {
        label: `${equipmentName} (${department})`,
        quantity: 0,
      };
    }

    acc[key].quantity += Number(request.requestedQuantity || 1);
    return acc;
  }, {});

  const topDemandedComponents = Object.values(demandMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 6);

  const barData = {
    labels: topDemandedComponents.map((item) => item.label),
    datasets: [
      {
        label: "Requested Quantity",
        data: topDemandedComponents.map((item) => item.quantity),
        backgroundColor: topDemandedComponents.map(
          (_, index) => chartPalette[index % chartPalette.length]
        ),
        borderRadius: 10,
        borderSkipped: false,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: isCompactLayout ? "y" : "x",
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        ticks: {
          color: isDark ? "#cbd5e1" : "#475569",
          precision: 0,
        },
        grid: {
          display: isCompactLayout,
          color: isDark
            ? "rgba(148, 163, 184, 0.15)"
            : "rgba(148, 163, 184, 0.18)",
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: isDark ? "#cbd5e1" : "#475569",
          precision: 0,
        },
        grid: {
          color: isDark
            ? "rgba(148, 163, 184, 0.15)"
            : "rgba(148, 163, 184, 0.18)",
          display: !isCompactLayout,
        },
      },
    },
  };

  const assetDistribution = requests
    .filter((request) => request.status === "approved")
    .reduce(
      (acc, request) => {
        const requested = Number(request.requestedQuantity || 1);
        const returned = Number(request.returnedQuantity || 0);
        const damaged = Number(request.damagedQuantity || 0);
        const taken = Math.max(0, requested - returned - damaged);

        acc.taken += taken;
        acc.returned += returned;
        acc.damaged += damaged;

        return acc;
      },
      { taken: 0, returned: 0, damaged: 0 }
    );

  const pieData = {
    labels: ["Taken", "Returned", "Damaged"],
    datasets: [
      {
        data: [
          assetDistribution.taken,
          assetDistribution.returned,
          assetDistribution.damaged,
        ],
        backgroundColor: doughnutColors,
        borderWidth: 0,
        hoverOffset: 16,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "62%",
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1100,
    },
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: isDark ? "#e2e8f0" : "#334155",
          usePointStyle: true,
          pointStyle: "circle",
          padding: 18,
          boxWidth: 10,
          boxHeight: 10,
        },
      },
    },
  };

  const recentRequests = [...requests]
    .sort((a, b) => {
      const firstDate = new Date(
        b.requestedAt || b.respondedAt || b.returnUpdatedAt || 0
      ).getTime();
      const secondDate = new Date(
        a.requestedAt || a.respondedAt || a.returnUpdatedAt || 0
      ).getTime();

      return firstDate - secondDate;
    })
    .slice(0, 6);

  const doughnutChartKey = `${assetDistribution.taken}-${assetDistribution.returned}-${assetDistribution.damaged}`;

  if (loading) {
    return (
      <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
        <div className="mb-6 animate-pulse">
          <div className="h-9 w-48 rounded-lg bg-[#20103f]" />
          <div className="mt-3 h-4 w-80 rounded-lg bg-[#1a0d35]" />
        </div>

        <div className="mb-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="app-card rounded-2xl p-5 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="w-full">
                  <div className="h-4 w-28 rounded bg-[#231248]" />
                  <div className="mt-4 h-8 w-16 rounded bg-[#2b1658]" />
                </div>
                <div className="h-12 w-12 rounded-xl bg-[#2b1658]" />
              </div>
            </div>
          ))}
        </div>

        <div className="mb-6 grid gap-4 xl:grid-cols-3">
          <div className="app-card rounded-2xl p-5 xl:col-span-2 animate-pulse">
            <div className="h-5 w-64 rounded bg-[#231248]" />
            <div className="mt-3 h-4 w-48 rounded bg-[#1a0d35]" />
            <div className="mt-6 h-[300px] rounded-2xl bg-[#100823]" />
          </div>

          <div className="app-card rounded-2xl p-5 animate-pulse">
            <div className="h-5 w-40 rounded bg-[#231248]" />
            <div className="mt-3 h-4 w-44 rounded bg-[#1a0d35]" />
            <div className="mt-8 flex items-center justify-center">
              <div className="h-56 w-56 rounded-full border-[24px] border-[#2b1658] border-t-[#4c1d95]" />
            </div>
          </div>
        </div>

        <div className="app-card rounded-2xl p-5 animate-pulse">
          <div className="h-5 w-44 rounded bg-[#231248]" />
          <div className="mt-6 space-y-4">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-10 rounded-xl bg-[#100823]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
      <h1 className="mb-2 text-2xl font-bold sm:text-3xl">Dashboard</h1>
      <p className="mb-6 text-gray-400">
        Admin overview with live student, faculty, asset, and request data.
      </p>

      <div className="mb-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <motion.div
            key={item.title}
            whileHover={{ scale: 1.03 }}
            className="app-card flex items-center justify-between rounded-2xl p-5"
          >
            <div>
              <p className="text-sm text-gray-400">{item.title}</p>
              <h2 className="mt-2 text-3xl font-bold">
                {loading ? "..." : item.value}
              </h2>
            </div>

            <div className={`rounded-xl bg-gradient-to-r p-3 text-lg ${item.color}`}>
              {item.icon}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mb-6 grid gap-4 xl:grid-cols-3">
        <div className="app-card rounded-2xl p-5 xl:col-span-2">
          <h2 className="mb-1 text-lg font-semibold">
            Top 6 Demanded Components by Faculty Department
          </h2>
          <p className="mb-4 text-sm text-slate-400">
            Based on total student requested quantity.
          </p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="h-[320px] sm:h-[360px]"
          >
            {topDemandedComponents.length > 0 ? (
              <Bar data={barData} options={barOptions} />
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-400">
                No request data available yet.
              </div>
            )}
          </motion.div>
        </div>

        <div className="app-card rounded-2xl p-5">
          <h2 className="mb-1 text-lg font-semibold">Asset Distribution</h2>
          <p className="mb-4 text-sm text-slate-400">
            Current taken, returned, and damaged quantities.
          </p>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="h-[320px] sm:h-[360px]"
          >
            {assetDistribution.taken > 0 ||
            assetDistribution.returned > 0 ||
            assetDistribution.damaged > 0 ? (
              <Doughnut
                key={doughnutChartKey}
                data={pieData}
                options={pieOptions}
              />
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-400">
                No approved asset activity available yet.
              </div>
            )}
          </motion.div>
        </div>
      </div>

      <div className="app-card rounded-2xl p-5">
        <h2 className="mb-4 text-lg font-semibold">Recent Request Activity</h2>

        <div className="space-y-3 md:hidden">
          {recentRequests.length > 0 ? (
            recentRequests.map((request) => (
              <div
                key={request.id}
                className="app-card-soft rounded-2xl p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {getStudentName(request)}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {request.equipmentName || "Equipment"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getStatusColor(
                      request.status
                    )}`}
                  >
                    {request.status || "unknown"}
                  </span>
                </div>

                <div className="mt-3 grid gap-2 text-sm text-slate-500">
                  <p>
                    Department:{" "}
                    {getFacultyDepartment(facultyById[request.facultyId])}
                  </p>
                  <p>
                    Date:{" "}
                    {formatDate(
                      request.returnUpdatedAt ||
                        request.respondedAt ||
                        request.requestedAt
                    )}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-400">
              No request activity available yet.
            </div>
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-[700px] w-full text-left">
            <thead>
              <tr className="text-sm text-gray-400">
                <th className="pb-3">Student</th>
                <th className="pb-3">Equipment</th>
                <th className="pb-3">Department</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Date</th>
              </tr>
            </thead>

            <tbody>
              {recentRequests.length > 0 ? (
                recentRequests.map((request) => (
                  <tr key={request.id} className="border-t border-slate-800">
                    <td className="py-3">{getStudentName(request)}</td>
                    <td className="py-3">{request.equipmentName || "Equipment"}</td>
                    <td className="py-3">
                      {getFacultyDepartment(facultyById[request.facultyId])}
                    </td>
                    <td className={`py-3 font-medium capitalize ${getStatusColor(request.status)}`}>
                      {request.status || "unknown"}
                    </td>
                    <td className="py-3 text-slate-300">
                      {formatDate(
                        request.returnUpdatedAt ||
                          request.respondedAt ||
                          request.requestedAt
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-sm text-slate-400">
                    No request activity available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDbHomeLive;
