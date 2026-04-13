import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Bar, Doughnut } from "react-chartjs-2";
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

const DbHomeStudent = () => {
  const { isDark } = useTheme();
  const [student, setStudent] = useState(null);

  // ✅ GET LOGGED USER
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    const id = token.split("_")[1];

    axios.get("http://localhost:5000/users").then((res) => {
      const user = res.data.find((u) => u.id === id);
      setStudent(user);
    });
  }, []);

  // 📊 BAR DATA
  const barData = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  datasets: [
    {
      label: "Study Hours",
      data: [2, 3, 4, 3, 5, 4],
      backgroundColor: [
        "#0ea5e9", // sky
        "#6366f1", // indigo
        "#22c55e", // green
        "#f59e0b", // orange
        "#ef4444", // red
        "#a855f7", // purple
      ],
      borderRadius: 6, // 🔥 nice rounded bars
    },
  ],
};

  // 🍩 DOUGHNUT DATA
  const doughnutData = {
    labels: ["Video", "Reading", "Practice"],
    datasets: [
      {
        data: [40, 30, 30],
        backgroundColor: ["#0ea5e9", "#6366f1", "#22c55e"],
      },
    ],
  };

  return (
    <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>

      {/* 🔥 HEADER */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-500 p-6 text-white shadow sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            Hi, {student?.fullName || "Student"} 👋
          </h2>
          <p className="text-sm opacity-90">
            Keep learning — you're doing great 🚀
          </p>
        </div>

        <img
          src="https://cdn-icons-png.flaticon.com/512/3135/3135755.png"
          className="w-20"
          alt=""
        />
      </div>

      {/* 📊 STATS */}
      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

        <div className="app-card rounded-xl p-5">
          <h4 className="text-gray-500 text-sm">Branch</h4>
          <h2 className="text-xl font-bold">{student?.branch || "CSE"}</h2>
        </div>

        <div className="app-card rounded-xl p-5">
          <h4 className="text-gray-500 text-sm">Mobile</h4>
          <h2 className="text-xl font-bold">{student?.mobile}</h2>
        </div>

        <div className="app-card rounded-xl p-5">
          <h4 className="text-gray-500 text-sm">Courses</h4>
          <h2 className="text-xl font-bold">3 Active</h2>
        </div>

      </div>

      {/* 📊 CHARTS */}
      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Bar */}
        <div className="app-card rounded-2xl p-5 xl:col-span-2">
          <h3 className="mb-3 font-semibold text-gray-700">
            Weekly Study
          </h3>
          <Bar data={barData} />
        </div>

        {/* Doughnut */}
        <div className="app-card rounded-2xl p-5">
          <h3 className="mb-3 font-semibold text-gray-700">
            Learning Split
          </h3>
          <Doughnut data={doughnutData} />
        </div>

      </div>

      {/* 📚 COURSES */}
      <div className="app-card rounded-2xl p-5">
        <h3 className="mb-4 font-semibold text-gray-700">
          My Courses
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

          {["Web Dev", "Physics", "Biology"].map((course, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.05 }}
              className="app-card-soft rounded-xl border border-sky-200 p-4"
            >
              <h4 className="font-semibold">{course}</h4>

              <div className="w-full bg-gray-200 h-2 rounded mt-2">
                <div className="h-2 bg-sky-500 rounded w-[60%]"></div>
              </div>

              <p className="text-sm text-gray-500 mt-1">
                60% completed
              </p>
            </motion.div>
          ))}

        </div>
      </div>

    </div>
  );
};

export default DbHomeStudent;
