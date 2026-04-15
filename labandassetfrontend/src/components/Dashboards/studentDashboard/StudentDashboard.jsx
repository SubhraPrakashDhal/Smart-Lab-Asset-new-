import React from "react";
import { Outlet } from "react-router-dom";
import SideBarstd from "./StudentComponents/sidebarStudent/SideBarstd";
import DashboardShell from "../shared/DashboardShell";

const StudentDashboard = () => {
  return (
    <DashboardShell SidebarComponent={SideBarstd} title="Student Dashboard">
        <Outlet />
    </DashboardShell>
  );
};

export default StudentDashboard;
