import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./AdminComponents/sidebar/Sidebar";
import DashboardShell from "../shared/DashboardShell";

const AdminDashboard = () => {
  return (
    <DashboardShell SidebarComponent={Sidebar} title="Admin Dashboard">
        <Outlet />
    </DashboardShell>
  );
};

export default AdminDashboard;
