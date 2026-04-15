import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Bar, Doughnut } from "react-chartjs-2";
import { FaFlask, FaBoxOpen, FaUsers, FaClipboardList } from "react-icons/fa";
import { useTheme } from "../../../../theme/ThemeContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

const BAR_COLORS = [
  "#0ea5e9",
  "#8b5cf6",
  "#22c55e",
  "#f97316",
  "#ef4444",
  "#14b8a6",
];

const FacultyDbHomeLive = () => {
  const { isDark } = useTheme();
  const [facultyId, setFacultyId] = useState("");
  const [users, setUsers] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCompactLayout, setIsCompactLayout] = useState(false);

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

    const fetchDashboardData = async () => {
      try {
        const [usersRes, equipmentsRes, requestsRes] = await Promise.all([
          axios.get("http://localhost:5000/users"),
          axios.get(`http://localhost:5000/equipments?facultyId=${facultyId}`),
          axios.get(`http://localhost:5000/requests?facultyId=${facultyId}`),
        ]);

        if (!isMounted) return;

        setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
        setEquipments(Array.isArray(equipmentsRes.data) ? equipmentsRes.data : []);
        setRequests(Array.isArray(requestsRes.data) ? requestsRes.data : []);
      } catch (error) {
        console.error("Fetch faculty dashboard data failed:", error);
        if (isMounted) {
          setUsers([]);
          setEquipments([]);
          setRequests([]);
        }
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
  }, [facultyId]);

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

  const studentCount = users.filter((user) => user.role === "student").length;
  const myAssetsCount = equipments.length;
  const damagedCount = equipments.reduce(
    (total, item) => total + Number(item.damaged || 0),
    0
  );
  const requestCount = requests.length;

  const approvedRequests = requests.filter(
    (request) => request.status === "approved"
  );

  const currentTakenCount = approvedRequests.reduce((total, request) => {
    const requestedQuantity = Number(request.requestedQuantity || 1);
    const returnedQuantity = Number(request.returnedQuantity || 0);
    const damagedQuantity = Number(request.damagedQuantity || 0);

    return (
      total +
      Math.max(0, requestedQuantity - returnedQuantity - damagedQuantity)
    );
  }, 0);

  const returnedCount = approvedRequests.reduce(
    (total, request) => total + Number(request.returnedQuantity || 0),
    0
  );

  const damagedRequestCount = approvedRequests.reduce(
    (total, request) => total + Number(request.damagedQuantity || 0),
    0
  );

  const topEquipmentMap = approvedRequests.reduce((acc, request) => {
    const equipmentName = request.equipmentName || "Equipment";
    acc[equipmentName] =
      (acc[equipmentName] || 0) + Number(request.requestedQuantity || 1);
    return acc;
  }, {});

  const topEquipments = Object.entries(topEquipmentMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const stats = [
    {
      title: "All Students",
      value: studentCount,
      icon: <FaUsers />,
      color: "from-sky-400 to-blue-500",
    },
    {
      title: "My Assets",
      value: myAssetsCount,
      icon: <FaBoxOpen />,
      color: "from-purple-400 to-pink-400",
    },
    {
      title: "Damaged",
      value: damagedCount,
      icon: <FaFlask />,
      color: "from-green-400 to-emerald-500",
    },
    {
      title: "Total Requests",
      value: requestCount,
      icon: <FaClipboardList />,
      color: "from-orange-400 to-red-400",
    },
  ];

  const barData = {
    labels:
      topEquipments.length > 0
        ? topEquipments.map(([equipmentName]) => equipmentName)
        : ["No Data"],
    datasets: [
      {
        label: "Taken Quantity",
        data:
          topEquipments.length > 0
            ? topEquipments.map(([, quantity]) => quantity)
            : [0],
        backgroundColor:
          topEquipments.length > 0
            ? BAR_COLORS.slice(0, topEquipments.length)
            : ["#cbd5e1"],
        borderRadius: 10,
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
          display: !isCompactLayout,
          color: isDark
            ? "rgba(148, 163, 184, 0.15)"
            : "rgba(148, 163, 184, 0.18)",
        },
      },
    },
  };

  const pieData = {
    labels: ["Taken", "Returned", "Damaged"],
    datasets: [
      {
        data: [currentTakenCount, returnedCount, damagedRequestCount],
        backgroundColor: ["#0ea5e9", "#22c55e", "#ef4444"],
        borderColor: isDark ? "#0f172a" : "#ffffff",
        borderWidth: 2,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "60%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: isDark ? "#e2e8f0" : "#475569",
          padding: 18,
          usePointStyle: true,
        },
      },
    },
  };

  const recentActivity = [...requests]
    .sort(
      (a, b) =>
        new Date(
          b.returnUpdatedAt || b.respondedAt || b.requestedAt || 0
        ).getTime() -
        new Date(
          a.returnUpdatedAt || a.respondedAt || a.requestedAt || 0
        ).getTime()
    )
    .slice(0, 3);

  if (loading) {
    return (
      <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
        <div className="app-card rounded-2xl p-6">
          <p className="text-sky-700 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-sky-700 sm:text-3xl">Faculty Dashboard</h1>
        <p className="text-gray-500">
          Welcome back! Manage your lab and track equipment usage.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
        {stats.map((item) => (
          <motion.div
            key={item.title}
            whileHover={{ scale: 1.03 }}
            className="app-card flex items-center justify-between rounded-2xl p-5"
          >
            <div>
              <p className="text-gray-500 text-sm">{item.title}</p>
              <h2 className="text-2xl font-bold">{item.value}</h2>
            </div>

            <div
              className={`p-3 rounded-xl text-white bg-gradient-to-r ${item.color}`}
            >
              {item.icon}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <div className="app-card rounded-2xl p-5 xl:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-sky-700">
            Top Equipments Taken By Students
          </h2>
          <div className="h-[320px] sm:h-[360px]">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        <div className="app-card rounded-2xl p-5">
          <h2 className="mb-4 text-lg font-semibold text-sky-700">
            Taken, Returned and Damaged
          </h2>
          <div className="h-[320px] sm:h-[360px]">
            <Doughnut data={pieData} options={pieOptions} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="p-5 bg-gradient-to-r from-sky-400 to-blue-500 text-white rounded-2xl shadow-md"
        >
          <h3 className="text-lg font-semibold">Students Registered</h3>
          <p className="text-sm opacity-90">
            Total registered students: {studentCount}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.03 }}
          className="p-5 bg-gradient-to-r from-cyan-400 to-sky-500 text-white rounded-2xl shadow-md"
        >
          <h3 className="text-lg font-semibold">Equipment Listed</h3>
          <p className="text-sm opacity-90">
            Assets listed by you: {myAssetsCount}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.03 }}
          className="p-5 bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-2xl shadow-md"
        >
          <h3 className="text-lg font-semibold">Damage Summary</h3>
          <p className="text-sm opacity-90">
            Total damaged quantity: {damagedCount}
          </p>
        </motion.div>
      </div>

      <div className="app-card rounded-2xl p-5">
        <h2 className="mb-4 text-lg font-semibold text-sky-700">
          Recent Activity
        </h2>

        {recentActivity.length === 0 ? (
          <p className="text-sm text-gray-500">
            Activity will appear here when students start requesting equipments.
          </p>
        ) : (
          <ul className="space-y-3 text-sm text-gray-600">
            {recentActivity.map((request) => {
              const requestedQuantity = Number(request.requestedQuantity || 1);
              const returnedQuantity = Number(request.returnedQuantity || 0);
              const damagedQuantity = Number(request.damagedQuantity || 0);

              return (
                <li key={request.id}>
                  {request.studentName || "Student"} requested{" "}
                  {request.equipmentName || "Equipment"} ({requestedQuantity}).
                  Status: {request.status}
                  {returnedQuantity || damagedQuantity
                    ? ` | Returned: ${returnedQuantity}, Damaged: ${damagedQuantity}`
                    : ""}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default FacultyDbHomeLive;
