import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTheme } from "../../../../theme/ThemeContext";

const getFacultyName = (faculty) => faculty?.name || faculty?.fullName || "-";
const getFacultyDepartment = (faculty) =>
  faculty?.department || faculty?.branch || "-";

const FacultyRequestReg = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [pendingFaculty, setPendingFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const fetchPendingFaculty = async () => {
    try {
      const usersRes = await axios.get("http://localhost:5000/users");
      const users = Array.isArray(usersRes.data) ? usersRes.data : [];

      setPendingFaculty(
        users.filter(
          (user) => user.role === "faculty" && user.status === "pending"
        )
      );
    } catch (error) {
      console.error("Fetch pending faculty failed:", error);
      setPendingFaculty([]);
      toast.error("Unable to load faculty requests right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingFaculty();
  }, []);

  const handleStatusUpdate = async (faculty, nextStatus) => {
    try {
      setUpdatingId(faculty.id);

      if (nextStatus === "approved") {
        await axios.patch(`http://localhost:5000/users/${faculty.id}`, {
          status: nextStatus,
        });
      } else {
        await axios.delete(`http://localhost:5000/users/${faculty.id}`);
      }

      setPendingFaculty((prev) => prev.filter((item) => item.id !== faculty.id));
      toast.success(
        nextStatus === "approved"
          ? `${getFacultyName(faculty)} approved successfully.`
          : `${getFacultyName(faculty)} rejected and removed successfully.`
      );
    } catch (error) {
      console.error("Faculty approval update failed:", error);
      toast.error("Unable to update faculty request right now.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div
      className={`app-page min-h-screen w-full p-4 sm:p-6 ${
        isDark ? "text-white" : "text-gray-800"
      }`}
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Faculty Requests</h1>
          <p
            className={`mt-1 text-sm ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Review pending faculty registrations and approve or reject them.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin-dashboard/faculty")}
          className="rounded-lg bg-slate-500 px-4 py-2 text-white transition hover:bg-slate-600"
        >
          Back to Faculty Data
        </button>
      </div>

      {loading ? (
        <div className="app-card rounded-2xl px-4 py-8 text-center text-sm text-slate-400">
          Loading faculty requests...
        </div>
      ) : pendingFaculty.length === 0 ? (
        <div className="app-card rounded-2xl px-4 py-8 text-center text-sm text-slate-400">
          No pending faculty requests right now.
        </div>
      ) : (
        <div className="grid gap-4">
          {pendingFaculty.map((faculty) => {
            const isUpdating = updatingId === faculty.id;

            return (
              <div key={faculty.id} className="app-card rounded-2xl p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold">
                      {getFacultyName(faculty)}
                    </h2>
                    <p
                      className={`text-sm ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      Email: {faculty.email || "-"}
                    </p>
                    <p
                      className={`text-sm ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      Department: {getFacultyDepartment(faculty)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleStatusUpdate(faculty, "approved")}
                      className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Approve
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleStatusUpdate(faculty, "rejected")}
                      className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FacultyRequestReg;
