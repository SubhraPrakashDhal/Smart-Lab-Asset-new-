import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./AdminComponents/sidebar/Sidebar";

const AdminDashboard = () => {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="ml-[280px] min-h-screen flex-1 overflow-x-auto p-4 md:p-6">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminDashboard;
