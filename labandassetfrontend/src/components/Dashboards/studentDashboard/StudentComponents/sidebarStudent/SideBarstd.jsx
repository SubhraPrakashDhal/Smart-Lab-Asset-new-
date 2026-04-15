import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaBook,
  FaClipboardList,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";
import { useTheme } from "../../../../../theme/ThemeContext";
import { clearAuthSession } from "../../../../../utils/auth";

const SideBarstd = ({ onNavigate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useTheme();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      const id = token.split("_")[1];

      axios.get(`http://localhost:5000/users/${id}`)
        .then((res) => {
          setCurrentUser(res.data);
        })
        .catch(() => {});
    }
  }, []);

  const logout = () => {
    clearAuthSession();
    navigate("/");
    onNavigate?.();
  };

  const menu = [
    { name: "Dashboard", icon: <FaTachometerAlt />, path: "/student-dashboard", exact: true },
    { name: "Equipments", icon: <FaBook />, path: "/student-dashboard/equipments" },
    { name: "Requests", icon: <FaClipboardList />, path: "/student-dashboard/requests" },
    { name: "Settings", icon: <FaCog />, path: "/student-dashboard/settings" },
  ];

  const isActivePath = (item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }

    return location.pathname.startsWith(item.path);
  };

  return (
    <div
      className={`app-sidebar flex h-full min-h-screen w-[280px] flex-col justify-between border-r p-4 shadow-lg lg:shadow-none ${
        isDark ? "text-white" : "text-slate-900"
      }`}
    >

      {/* TOP */}
      <div>
        {/* LOGO */}
        <h2 className="mb-6 text-center text-xl font-bold tracking-wide text-purple-600">
          Student Dashboard
        </h2>

        {/* PROFILE CENTER */}
        <div className="flex flex-col items-center mb-6">

          <img
            src={
              currentUser
                ? `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    currentUser.fullName || "S"
                  )}&background=7c3aed&color=fff&size=128`
                : "https://i.pravatar.cc/80"
            }
            alt="student"
            className="w-20 h-20 rounded-full shadow-md"
          />

          <h3 className="mt-3 text-sm font-semibold text-gray-700">
            {currentUser?.fullName || "Student Name"}
          </h3>

          <p className="text-xs text-gray-400">
            {currentUser?.branch || "Branch"}
          </p>

        </div>

        {/* DIVIDER */}
        <div className="mb-4 border-t border-gray-200"></div>

        {/* MENU */}
        <div className="space-y-2">

          {menu.map((item, index) => (
            <button
              type="button"
              key={index}
              onClick={() => {
                navigate(item.path);
                onNavigate?.();
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-all duration-200 ${
                isActivePath(item)
                  ? isDark
                    ? "bg-violet-500/15 text-violet-200 shadow-sm"
                    : "bg-purple-100 text-purple-700 shadow-sm"
                  : isDark
                  ? "text-slate-300 hover:bg-white/5 hover:text-violet-200"
                  : "text-gray-600 hover:bg-purple-100 hover:text-purple-600"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm font-medium">{item.name}</span>
            </button>
          ))}

        </div>
      </div>

      {/* BOTTOM */}
      <button
        onClick={logout}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-red-500 transition-all duration-200 hover:bg-red-100"
      >
        <FaSignOutAlt />
        Logout
      </button>

    </div>
  );
};

export default SideBarstd;
