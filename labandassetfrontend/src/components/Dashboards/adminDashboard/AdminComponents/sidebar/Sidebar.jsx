import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaChalkboardTeacher,
  FaCog,
  FaSignOutAlt,
  FaTachometerAlt,
  FaUserGraduate,
} from "react-icons/fa";
import { useTheme } from "../../../../../theme/ThemeContext";
import { clearAuthSession } from "../../../../../utils/auth";

const Sidebar = ({ onNavigate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useTheme();
  const [pendingFacultyCount, setPendingFacultyCount] = useState(0);
  const avatarName = "AD";
  const adminAvatarFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    avatarName
  )}&background=fff&size=128&font-size=0.6&bold=true`;
  const [adminAvatarSrc, setAdminAvatarSrc] = useState(
    "https://pixabay.com/images/download/daweid-icon-7797704_1920.png"
  );

  const menu = [
    {
      name: "Dashboard Home",
      icon: FaTachometerAlt,
      path: "/admin-dashboard",
      exact: true,
    },
    {
      name: "Faculty Data",
      icon: FaChalkboardTeacher,
      path: "/admin-dashboard/faculty",
    },
    {
      name: "Student Data",
      icon: FaUserGraduate,
      path: "/admin-dashboard/students",
    },
    { name: "Settings", icon: FaCog, path: "/admin-dashboard/settings" },
  ];

  const isActivePath = (item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }

    return location.pathname.startsWith(item.path);
  };

  const handleNavigate = (path) => {
    navigate(path);
    onNavigate?.();
  };

  const logout = () => {
    clearAuthSession();
    navigate("/");
    onNavigate?.();
  };

  useEffect(() => {
    let isMounted = true;

    const fetchPendingFacultyCount = async () => {
      try {
        const usersRes = await axios.get("http://localhost:5000/users");
        const users = Array.isArray(usersRes.data) ? usersRes.data : [];
        const pendingFaculty = users.filter(
          (user) => user.role === "faculty" && user.status === "pending"
        );

        if (isMounted) {
          setPendingFacultyCount(pendingFaculty.length);
        }
      } catch (error) {
        if (isMounted) {
          setPendingFacultyCount(0);
        }
      }
    };

    fetchPendingFacultyCount();
    const intervalId = setInterval(fetchPendingFacultyCount, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  return (
    <div
      className={`app-sidebar flex h-full min-h-screen w-[280px] flex-col justify-between border-r p-4 shadow-lg lg:shadow-none ${
        isDark ? "text-white" : "text-slate-900"
      }`}
    >
      <div>
        <div className="mb-6 flex items-center gap-3">
          <img
            src={adminAvatarSrc}
            alt="admin"
            onError={() => setAdminAvatarSrc(adminAvatarFallback)}
            className="h-11 w-11 rounded-full border border-gray-200 object-cover"
          />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Admin</h3>
            <p className="text-xs text-slate-500">System Admin</p>
          </div>
        </div>

        <div className="space-y-2">
          {menu.map((item) => {
            const active = isActivePath(item);

            return (
              <button
                key={item.name}
                type="button"
                onClick={() => handleNavigate(item.path)}
                className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
                  active
                    ? isDark
                      ? "bg-violet-500/15 text-violet-200 shadow-sm"
                      : "bg-purple-100 text-purple-700 shadow-sm"
                    : isDark
                    ? "text-slate-300 hover:bg-white/5 hover:text-violet-200"
                    : "text-slate-600 hover:bg-purple-50 hover:text-purple-700"
                }`}
              >
                {React.createElement(item.icon, {
                  className: active
                    ? isDark
                      ? "text-violet-200"
                      : "text-purple-700"
                    : isDark
                    ? "text-slate-400"
                    : "text-slate-500",
                })}
                <span className="text-sm font-medium">{item.name}</span>
                {item.name === "Faculty Data" && pendingFacultyCount > 0 ? (
                  <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-semibold text-white">
                    {pendingFacultyCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={logout}
        className="flex items-center gap-3 rounded-2xl p-3 text-red-500 transition hover:bg-red-50"
      >
        <FaSignOutAlt />
        Logout
      </button>
    </div>
  );
};

export default Sidebar;
