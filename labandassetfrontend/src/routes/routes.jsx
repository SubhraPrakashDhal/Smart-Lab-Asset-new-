import { createBrowserRouter } from "react-router-dom";
import LoginPage from "../pages/Login/LoginPage";
import RegisterPage from "../pages/register/RegisterPage";
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword";
import ResetPassword from "../pages/ResetPassword/ResetPassword";
import StudentDashboard from "../components/Dashboards/studentDashboard/StudentDashboard";
import FacultyDashboard from "../components/Dashboards/FacultyDashboard/FacultyDashboard";
import AdminDashboard from "../components/Dashboards/adminDashboard/AdminDashboard";
import PrivateRouting from "../Privaterouting/PrivateRouting";
import AdminDbHomeLive from "../components/Dashboards/adminDashboard/AdminComponents/AdminDbHomeLive";
import FacultyDataLive from "../components/Dashboards/adminDashboard/AdminComponents/FacultyDataLive";
import FacultyRequestReg from "../components/Dashboards/adminDashboard/AdminComponents/FacultyRequestReg";
import StudentDataLive from "../components/Dashboards/adminDashboard/AdminComponents/StudentDataLive";
import AdminSettingsPage from "../components/Dashboards/adminDashboard/AdminComponents/AdminSettingsPage";
import FacultyDbHomeLive from "../components/Dashboards/FacultyDashboard/FacultyComponents/FacultyDbHomeLive";
import FacultyStudents from "../components/Dashboards/FacultyDashboard/FacultyComponents/FacultyStudents";
import RequestsPage from "../components/Dashboards/FacultyDashboard/FacultyComponents/RequestsPage";
import FacultyEquipmentsPage from "../components/Dashboards/FacultyDashboard/FacultyComponents/FacultyEquipmentsPage";
import FacultySettingsPage from "../components/Dashboards/FacultyDashboard/FacultyComponents/FacultySettingsPage";
import DbHomeStudent from "../components/Dashboards/studentDashboard/StudentComponents/DbHomeStudent";
import EquipmentsList from "../components/Dashboards/studentDashboard/StudentComponents/EquipmentsList";
import StudentRequestsPage from "../components/Dashboards/studentDashboard/StudentComponents/StudentRequestsPage";
import StudentSettingsPage from "../components/Dashboards/studentDashboard/StudentComponents/StudentSettingsPage";
export const routes = createBrowserRouter([

    {
        path: "/",
        element: <LoginPage/>
    },
    {
        path: "/register",
        element: <RegisterPage/>
    },
    {
        path: "/forgot-password",
        element: <ForgotPassword />
    },
    {
        path: "/reset-password/:token",
        element: <ResetPassword />
    },

    // ✅ STUDENT
    {
        element: <PrivateRouting allowedRoles={["student"]} />,
        children: [
            {
                path: "/student-dashboard",
                element: <StudentDashboard />,
                children: [
                    {
                        index: true,
                        element:<DbHomeStudent/>
                    },
                    {
                        path:"equipments",
                        element: <EquipmentsList/>
                    },
                    {
                        path:"requests",
                        element: <StudentRequestsPage/>
                    },
                    {
                        path:"settings",
                        element: <StudentSettingsPage/>
                    }
                    
                ]
            }
        ]
    },

    // ✅ FACULTY
    {
        element: <PrivateRouting allowedRoles={["faculty"]} />,
        children: [
            {
                path: "/faculty-dashboard",
                element: <FacultyDashboard />,
                children: [
                    {
                        index: true,
                        element: <FacultyDbHomeLive/>
                    },
                    {
                        path: "students",
                        element: <FacultyStudents/>
                    },
                    {
                        path: "requests",
                        element: <RequestsPage/>
                    },
                    {
                        path:"settings",
                        element: <FacultySettingsPage/>
                    },
                    {
                        path:"equipments",
                        element: <FacultyEquipmentsPage/>
                    }
                ]
            }
        ]
    },

    // ✅ ADMIN
    {
        element: <PrivateRouting allowedRoles={["admin"]} />,
        children: [
            {
                path: "/admin-dashboard",
                element: <AdminDashboard />,
                children: [
                    {
                        index: true,
                        element:<AdminDbHomeLive/>
                    },
                    {
                        path: "faculty",
                        element: <FacultyDataLive/>
                    },
                    {
                        path: "faculty-requests",
                        element: <FacultyRequestReg/>
                    },
                    {
                        path: "students",
                        element: <StudentDataLive/>
                    },
                    {
                        path: "settings",
                        element: <AdminSettingsPage/>
                    }
                ]
            }
        ]
    }

])
