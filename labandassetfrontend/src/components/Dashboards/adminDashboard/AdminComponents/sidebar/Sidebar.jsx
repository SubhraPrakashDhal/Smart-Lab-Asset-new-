import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaChalkboardTeacher,
  FaCog,
  FaSignOutAlt,
  FaTachometerAlt,
  FaUserGraduate,
} from "react-icons/fa";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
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
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="fixed left-0 top-0 z-40 flex h-screen w-[280px] flex-col justify-between border-r border-gray-100 bg-white p-4 shadow-lg">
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
                    ? "bg-purple-100 text-purple-700 shadow-sm"
                    : "text-slate-600 hover:bg-purple-50 hover:text-purple-700"
                }`}
              >
                {React.createElement(item.icon, {
                  className: active
                    ? "text-purple-700"
                    : "text-slate-500",
                })}
                <span className="text-sm font-medium">{item.name}</span>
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
