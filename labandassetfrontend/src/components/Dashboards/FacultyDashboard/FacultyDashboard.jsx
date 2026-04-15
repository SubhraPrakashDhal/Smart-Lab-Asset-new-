import React from "react";
import { Outlet } from "react-router-dom";
import FacSideBar from "./FacultyComponents/sidebar/FacSideBar";
import DashboardShell from "../shared/DashboardShell";

const FacultyDashboard = () => {
  return (
    <DashboardShell SidebarComponent={FacSideBar} title="Faculty Dashboard">
        <Outlet />
    </DashboardShell>
  );
};

export default FacultyDashboard;
