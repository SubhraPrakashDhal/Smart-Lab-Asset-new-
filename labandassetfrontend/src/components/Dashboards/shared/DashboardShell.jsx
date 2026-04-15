import React, { useEffect, useState } from "react";
import { FaBars } from "react-icons/fa";
import { useLocation } from "react-router-dom";
import { useTheme } from "../../../theme/ThemeContext";

const DashboardShell = ({ SidebarComponent, title, children }) => {
  const { isDark } = useTheme();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [sidebarOpen]);

  return (
    <div
      className={`min-h-screen w-full ${
        isDark ? "bg-[#050816] text-white" : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="flex min-h-screen">
        <div
          className={`app-overlay fixed inset-0 z-40 lg:hidden ${
            sidebarOpen ? "block" : "hidden"
          }`}
          onClick={() => setSidebarOpen(false)}
        />

        <div
          className={`fixed inset-y-0 left-0 z-50 w-[280px] transform transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarComponent onNavigate={() => setSidebarOpen(false)} />
        </div>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <div
            className={`sticky top-0 z-30 flex items-center justify-between border-b px-4 py-4 backdrop-blur lg:hidden ${
              isDark
                ? "border-white/10 bg-slate-950/85 text-white"
                : "border-slate-200 bg-white/90 text-slate-900"
            }`}
          >
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                isDark ? "bg-white/10 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              <FaBars />
            </button>
            <h1 className="text-base font-semibold">{title}</h1>
            <div className="w-11" />
          </div>

          <main className="min-w-0 flex-1 overflow-x-hidden px-3 py-3 sm:px-4 sm:py-4 lg:px-0 lg:py-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardShell;
