import React from "react";
import { motion } from "framer-motion";
import { Bar, Pie } from "react-chartjs-2";
import { FaUsers, FaUserTie, FaBox, FaBell } from "react-icons/fa";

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

const DashboardHome = () => {

  // 🔥 Stats Data
  const stats = [
    { title: "Total Students", value: 245, icon: <FaUsers />, color: "from-cyan-500 to-blue-500" },
    { title: "Total Faculty", value: 48, icon: <FaUserTie />, color: "from-pink-500 to-purple-500" },
    { title: "Total Assets", value: 156, icon: <FaBox />, color: "from-indigo-500 to-purple-500" },
    { title: "Active Requests", value: 12, icon: <FaBell />, color: "from-orange-500 to-red-500" },
  ];

  // 📊 Bar Chart
  const barData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Students",
        data: [60, 80, 90, 85, 100, 110],
        backgroundColor: "#6366f1",
      },
      {
        label: "Faculty",
        data: [30, 40, 50, 55, 60, 70],
        backgroundColor: "#a855f7",
      },
    ],
  };

  // 🥧 Pie Chart
  const pieData = {
    labels: ["Electronics", "Furniture", "Computers", "Lab Equipment", "Books"],
    datasets: [
      {
        data: [30, 20, 25, 15, 10],
        backgroundColor: [
          "#6366f1",
          "#a855f7",
          "#22d3ee",
          "#fb923c",
          "#ec4899",
        ],
      },
    ],
  };

  return (
    <div className="p-6 text-white bg-[#0b0420] min-h-screen">

      {/* Heading */}
      <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
      <p className="text-gray-400 mb-6">Welcome back, Admin. Here's what's happening today.</p>

      {/* 🔥 Cards */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        {stats.map((item, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.05 }}
            className="bg-[#140a2e] p-5 rounded-2xl shadow-lg flex justify-between items-center"
          >
            <div>
              <p className="text-gray-400 text-sm">{item.title}</p>
              <h2 className="text-2xl font-bold">{item.value}</h2>
              <p className="text-green-400 text-xs mt-1">↑ 12% vs last month</p>
            </div>

            <div className={`p-3 rounded-xl bg-gradient-to-r ${item.color}`}>
              {item.icon}
            </div>
          </motion.div>
        ))}
      </div>

   {/* 📊 Charts */}
      <div className="grid grid-cols-3 gap-3 mb-6">
  {/* Bar Chart (2 columns) */}
          <div className="col-span-2 bg-[#140a2e] p-5 rounded-2xl shadow-lg">
              <h2 className="mb-4 text-lg font-semibold">Users Growth</h2>
                <Bar data={barData} />
          </div>

          {/* Pie Chart (1 column) */}
          <div className="bg-[#140a2e] p-5 rounded-2xl shadow-lg">
            <h2 className="mb-4 text-lg font-semibold">Asset Distribution</h2>
              <Pie data={pieData} />
            </div>

      </div>

      {/* 📋 Table */}
      <div className="bg-[#140a2e] p-5 rounded-2xl shadow-lg">
        <h2 className="mb-4 text-lg font-semibold">Recent Activity</h2>

        <table className="w-full text-left">
          <thead>
            <tr className="text-gray-400 text-sm">
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            <tr className="border-t border-gray-700">
              <td className="py-2">Dr. Sarah Johnson</td>
              <td>Faculty</td>
              <td className="text-green-400">Active</td>
              <td>2024-02-05</td>
            </tr>

            <tr className="border-t border-gray-700">
              <td className="py-2">Michael Chen</td>
              <td>Student</td>
              <td className="text-green-400">Active</td>
              <td>2024-02-05</td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default DashboardHome;