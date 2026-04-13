import React from "react";
import { Outlet } from "react-router-dom";
import SideBarstd from "./StudentComponents/sidebarStudent/SideBarstd";

const StudentDashboard = () => {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <SideBarstd />
      <div className="ml-[280px] min-h-screen flex-1 overflow-x-auto p-4 md:p-6">
        <Outlet />
      </div>
    </div>
  );
};

export default StudentDashboard;
