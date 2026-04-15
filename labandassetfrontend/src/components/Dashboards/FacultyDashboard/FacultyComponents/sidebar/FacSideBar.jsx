import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUsers,
  FaClipboardList,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";
import { IoIosBasket } from "react-icons/io";
import { useTheme } from "../../../../../theme/ThemeContext";
import { clearAuthSession } from "../../../../../utils/auth";

const FacSideBar = ({ onNavigate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useTheme();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [facultyId, setFacultyId] = useState("");
  const [pendingRequestCount, setPendingRequestCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const parts = token.split('_');
        const id = parts[1];
        if (id && id !== 'admin') {
          setFacultyId(id);
          axios.get(`http://localhost:5000/users/${id}`)
            .then((res) => {
              setCurrentUser(res.data);
            })
            .catch((err) => {
              console.error('Fetch user failed:', err);
            })
            .finally(() => {
              setLoading(false);
            });
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error('Parse token failed:', err);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!facultyId) return;

    let isMounted = true;

    const fetchPendingRequestCount = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/requests?facultyId=${facultyId}&status=pending`
        );

        if (isMounted) {
          setPendingRequestCount(res.data.length);
        }
      } catch (error) {
        if (isMounted) {
          setPendingRequestCount(0);
        }
      }
    };

    fetchPendingRequestCount();
    const intervalId = setInterval(fetchPendingRequestCount, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [facultyId]);

  const logout = () => {
    clearAuthSession();
    navigate("/");
    onNavigate?.();
  };

  const menu = [
    { name: "Dashboard", icon: <FaTachometerAlt />, path: "/faculty-dashboard", exact: true },
    { name: "Students", icon: <FaUsers />, path: "/faculty-dashboard/students" },
    { name: "Equipments", icon: <IoIosBasket />, path: "/faculty-dashboard/equipments" },
    { name: "Requests", icon: <FaClipboardList />, path: "/faculty-dashboard/requests" },
    { name: "Settings", icon: <FaCog />, path: "/faculty-dashboard/settings" },
  ];

  const isActivePath = (item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }

    return location.pathname.startsWith(item.path);
  };

  const facultyDisplayName = currentUser?.name || currentUser?.fullName || "faculty name";
  const facultyDepartment = currentUser?.department || currentUser?.branch || "department";
  const avatarName = currentUser?.name || currentUser?.fullName || "F";

  return (
    <div
      className={`app-sidebar flex h-full min-h-screen w-[280px] flex-col justify-between border-r p-4 shadow-lg lg:shadow-none ${
        isDark ? "text-white" : "text-slate-900"
      }`}
    >

      {/* TOP */}
      <div>
        {/* Title */}
        <h2 className="mb-6 text-xl font-bold text-sky-600">
          Faculty Panel
        </h2>

        {/* PROFILE CENTER */}
        <div className="flex flex-col items-center mb-6">
          <img
            src={currentUser ? `https://ui-avatars.com/api/?name=${encodeURIComponent(avatarName)}&background=skyblue&color=fff&size=128&font-size=0.6&bold=true` : "https://pixabay.com/images/download/daweid-icon-7797704_1920.png"}
            alt={facultyDisplayName}
            className="h-20 w-20 rounded-full border-4 border-sky-300 shadow-md"
          />
          {loading ? (
            <div className="mt-3 h-6 w-32 animate-pulse rounded bg-gray-200"></div>
          ) : (
            <>
              <h3 className="mt-3 font-semibold text-gray-700">{facultyDisplayName}</h3>
              <p className="text-xs text-gray-400">{facultyDepartment}</p>
            </>
          )}
        </div>

        {/* Divider */}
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
                    ? "bg-sky-500/15 text-sky-100 shadow-sm"
                    : "bg-sky-100 text-sky-700 shadow-sm"
                  : isDark
                  ? "text-slate-300 hover:bg-white/5 hover:text-sky-100"
                  : "text-gray-600 hover:bg-sky-100 hover:text-sky-600"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm font-medium">{item.name}</span>
              {item.name === "Requests" && pendingRequestCount > 0 ? (
                <span className="ml-auto min-w-[24px] h-6 px-2 rounded-full bg-rose-500 text-white text-xs font-semibold flex items-center justify-center">
                  {pendingRequestCount}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {/* BOTTOM LOGOUT */}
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

export default FacSideBar;
