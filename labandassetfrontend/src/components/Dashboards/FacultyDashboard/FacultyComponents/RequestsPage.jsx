import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaClipboardList } from "react-icons/fa";
import { toast } from "react-toastify";
import { useTheme } from "../../../../theme/ThemeContext";

const RequestsPage = () => {
  const { isDark } = useTheme();
  const [facultyId, setFacultyId] = useState("");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingRequest, setUpdatingRequest] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchField, setSearchField] = useState("all");
  const [clearingAllRequests, setClearingAllRequests] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedReturnRequest, setSelectedReturnRequest] = useState(null);
  const [savingReturn, setSavingReturn] = useState(false);
  const [returnForm, setReturnForm] = useState({
    returnedQuantity: "",
    damagedQuantity: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const id = token.split("_")[1];

      if (id && id !== "admin") {
        setFacultyId(id);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error("Parse token failed:", error);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!facultyId) return;

    let isMounted = true;

    const fetchRequests = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/requests?facultyId=${facultyId}`
        );

        const sortedRequests = [...res.data].sort(
          (a, b) =>
            new Date(b.requestedAt || 0).getTime() -
            new Date(a.requestedAt || 0).getTime()
        );

        await syncAllEquipmentInventories(sortedRequests);

        if (isMounted) {
          setRequests(sortedRequests);
        }
      } catch (error) {
        console.error("Fetch requests failed:", error);
        if (isMounted) {
          setRequests([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRequests();
    const intervalId = setInterval(fetchRequests, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [facultyId]);

  const pendingCount = requests.filter(
    (request) => request.status === "pending"
  ).length;
  const approvedCount = requests.filter(
    (request) => request.status === "approved"
  ).length;
  const rejectedCount = requests.filter(
    (request) => request.status === "rejected"
  ).length;
  const approvedStudentsCount = new Set(
    requests
      .filter((request) => request.status === "approved")
      .map((request) => request.studentId)
      .filter(Boolean)
  ).size;

  const formatDate = (value) => {
    if (!value) return "Not available";

    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClasses = (status) => {
    if (status === "approved") {
      return "bg-emerald-100 text-emerald-700";
    }

    if (status === "rejected") {
      return "bg-rose-100 text-rose-700";
    }

    return "bg-amber-100 text-amber-700";
  };

  const getRequestNumbers = (request) => {
    const requestedQuantity = Math.max(
      1,
      Number(request?.requestedQuantity || 1)
    );
    const returnedQuantity = Math.max(
      0,
      Number(request?.returnedQuantity || 0)
    );
    const damagedQuantity = Math.max(
      0,
      Number(request?.damagedQuantity || 0)
    );

    return {
      requestedQuantity,
      returnedQuantity,
      damagedQuantity,
    };
  };

  const getEquipmentStockFromRequests = (equipmentTotal, requestList) => {
    const totals = requestList
      .filter((request) => request.status === "approved")
      .reduce(
        (acc, request) => {
          const {
            requestedQuantity,
            returnedQuantity,
            damagedQuantity,
          } = getRequestNumbers(request);

          acc.taken += Math.max(
            0,
            requestedQuantity - returnedQuantity - damagedQuantity
          );
          acc.damaged += damagedQuantity;

          return acc;
        },
        { taken: 0, damaged: 0 }
      );

    return {
      available: Math.max(
        0,
        Number(equipmentTotal || 0) - totals.taken - totals.damaged
      ),
      taken: totals.taken,
      damaged: totals.damaged,
    };
  };

  const syncEquipmentInventory = async (equipmentId, requestList) => {
    if (!equipmentId) return null;

    const equipmentRes = await axios.get(
      `http://localhost:5000/equipments/${equipmentId}`
    );
    const equipment = equipmentRes.data;

    if (!equipment?.id) {
      return null;
    }

    const nextStock = getEquipmentStockFromRequests(
      Number(equipment.total || 0),
      requestList.filter((request) => request.equipmentId === equipmentId)
    );

    const currentAvailable = Number(equipment.available || 0);
    const currentTaken = Number(equipment.taken || 0);
    const currentDamaged = Number(equipment.damaged || 0);

    if (
      currentAvailable !== nextStock.available ||
      currentTaken !== nextStock.taken ||
      currentDamaged !== nextStock.damaged
    ) {
      await axios.patch(`http://localhost:5000/equipments/${equipmentId}`, {
        available: nextStock.available,
        taken: nextStock.taken,
        damaged: nextStock.damaged,
      });
    }

    return {
      ...equipment,
      ...nextStock,
    };
  };

  const syncAllEquipmentInventories = async (requestList) => {
    if (!facultyId) return;

    const equipmentsRes = await axios.get(
      `http://localhost:5000/equipments?facultyId=${facultyId}`
    );
    const facultyEquipments = Array.isArray(equipmentsRes.data)
      ? equipmentsRes.data
      : [];

    await Promise.all(
      facultyEquipments.map((equipment) =>
        syncEquipmentInventory(equipment.id, requestList)
      )
    );
  };

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const matchesSearch = (request) => {
    if (!normalizedSearchTerm) return true;

    const studentName = String(request.studentName || "").toLowerCase();
    const equipmentName = String(request.equipmentName || "").toLowerCase();

    if (searchField === "student") {
      return studentName.includes(normalizedSearchTerm);
    }

    if (searchField === "equipment") {
      return equipmentName.includes(normalizedSearchTerm);
    }

    return (
      studentName.includes(normalizedSearchTerm) ||
      equipmentName.includes(normalizedSearchTerm)
    );
  };

  const filteredRequests = requests.filter((request) => {
    const matchesStatus =
      activeFilter === "all" ? true : request.status === activeFilter;

    return matchesStatus && matchesSearch(request);
  });

  const stats = [
    {
      key: "all",
      title: "Total Requests",
      value: requests.length,
      valueClass: "text-sky-700",
      helper: "",
    },
    {
      key: "pending",
      title: "Pending Requests",
      value: pendingCount,
      valueClass: "text-amber-600",
      helper: "",
    },
    {
      key: "approved",
      title: "Approved Requests",
      value: approvedCount,
      valueClass: "text-emerald-600",
      helper: `Taken by ${approvedStudentsCount} student${
        approvedStudentsCount === 1 ? "" : "s"
      }`,
    },
    {
      key: "rejected",
      title: "Rejected Requests",
      value: rejectedCount,
      valueClass: "text-rose-600",
      helper: "",
    },
  ];

  const getFilterHeading = () => {
    if (activeFilter === "all") {
      return "All Requests";
    }

    return `${
      activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)
    } Requests`;
  };

  const getEmptyMessage = () => {
    if (normalizedSearchTerm) {
      return "No matching requests found";
    }

    if (activeFilter === "approved") {
      return "No approved requests yet";
    }

    if (activeFilter === "rejected") {
      return "No rejected requests yet";
    }

    if (activeFilter === "pending") {
      return "No pending requests right now";
    }

    return "No requests yet";
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSearchField("all");
    setActiveFilter("all");
  };

  const handleClearAllRequests = async () => {
    if (requests.length === 0) {
      toast.info("No requests available to clear.");
      return;
    }

    const isConfirmed = window.confirm(
      "Are you sure you want to delete all requests from this page?"
    );

    if (!isConfirmed) return;

    try {
      setClearingAllRequests(true);

      await Promise.all(
        requests.map((request) =>
          axios.delete(`http://localhost:5000/requests/${request.id}`)
        )
      );

      setRequests([]);
      setSearchTerm("");
      setSearchField("all");
      setActiveFilter("all");
      toast.success("All requests cleared successfully.");
    } catch (error) {
      toast.error("Unable to clear all requests right now.");
    } finally {
      setClearingAllRequests(false);
    }
  };

  const handleStatusUpdate = async (request, nextStatus) => {
    const actionKey = `${request.id}:${nextStatus}`;

    try {
      setUpdatingRequest(actionKey);

      const {
        requestedQuantity,
        returnedQuantity,
        damagedQuantity,
      } = getRequestNumbers(request);

      if (nextStatus === "approved") {
        if (!request.equipmentId) {
          toast.error("Equipment details are missing for this request.");
          return;
        }

        const equipmentRes = await axios.get(
          `http://localhost:5000/equipments/${request.equipmentId}`
        );
        const currentEquipment = equipmentRes.data;

        if (!currentEquipment?.id) {
          toast.error("This equipment could not be found.");
          return;
        }

        const currentStock = getEquipmentStockFromRequests(
          Number(currentEquipment.total || 0),
          requests.filter(
            (item) =>
              item.equipmentId === request.equipmentId &&
              item.status === "approved"
          )
        );

        if (requestedQuantity > currentStock.available) {
          toast.error("Requested quantity is more than current available stock.");
          return;
        }
      }

      const updatedRequest = {
        ...request,
        status: nextStatus,
        respondedAt: new Date().toISOString(),
        returnedQuantity,
        damagedQuantity,
      };

      const nextRequests = requests.map((item) =>
        item.id === request.id ? updatedRequest : item
      );

      await axios.patch(`http://localhost:5000/requests/${request.id}`, {
        status: nextStatus,
        respondedAt: updatedRequest.respondedAt,
        returnedQuantity: updatedRequest.returnedQuantity,
        damagedQuantity: updatedRequest.damagedQuantity,
      });

      if (request.equipmentId) {
        await syncEquipmentInventory(request.equipmentId, nextRequests);
      }

      setRequests(nextRequests);

      toast.success(
        `Request ${nextStatus === "approved" ? "approved" : "rejected"} successfully.`
      );
    } catch (error) {
      toast.error("Unable to update request status right now.");
    } finally {
      setUpdatingRequest("");
    }
  };

  const openReturnModal = (request) => {
    setSelectedReturnRequest(request);
    setReturnForm({
      returnedQuantity: "",
      damagedQuantity: "",
    });
    setShowReturnModal(true);
  };

  const closeReturnModal = () => {
    setShowReturnModal(false);
    setSelectedReturnRequest(null);
    setSavingReturn(false);
    setReturnForm({
      returnedQuantity: "",
      damagedQuantity: "",
    });
  };

  const handleReturnInputChange = (field, value) => {
    const digitsOnly = value.replace(/\D/g, "");

    setReturnForm((prev) => ({
      ...prev,
      [field]: digitsOnly,
    }));
  };

  const handleReturnSubmit = async () => {
    if (!selectedReturnRequest) return;

    const returnedNow = Number(returnForm.returnedQuantity || 0);
    const damagedNow = Number(returnForm.damagedQuantity || 0);
    const totalProcessedNow = returnedNow + damagedNow;
    const requestedQuantity = Number(
      selectedReturnRequest.requestedQuantity || 1
    );
    const alreadyReturned = Number(selectedReturnRequest.returnedQuantity || 0);
    const alreadyDamaged = Number(selectedReturnRequest.damagedQuantity || 0);
    const withStudentQuantity =
      requestedQuantity - alreadyReturned - alreadyDamaged;

    if (totalProcessedNow <= 0) {
      toast.error("Enter returned or damaged quantity.");
      return;
    }

    if (totalProcessedNow > withStudentQuantity) {
      toast.error("Return quantity exceeds what the student still has.");
      return;
    }

    if (!selectedReturnRequest.equipmentId) {
      toast.error("Equipment details are missing for this request.");
      return;
    }

    try {
      setSavingReturn(true);

      const updatedRequest = {
        ...selectedReturnRequest,
        returnedQuantity: alreadyReturned + returnedNow,
        damagedQuantity: alreadyDamaged + damagedNow,
        returnUpdatedAt: new Date().toISOString(),
      };

      const nextRequests = requests.map((item) =>
        item.id === selectedReturnRequest.id ? updatedRequest : item
      );

      await axios.patch(
        `http://localhost:5000/requests/${selectedReturnRequest.id}`,
        {
          returnedQuantity: updatedRequest.returnedQuantity,
          damagedQuantity: updatedRequest.damagedQuantity,
          returnUpdatedAt: updatedRequest.returnUpdatedAt,
        }
      );

      await syncEquipmentInventory(selectedReturnRequest.equipmentId, nextRequests);

      setRequests(nextRequests);

      toast.success("Return details updated successfully.");
      closeReturnModal();
    } catch (error) {
      toast.error("Unable to update return details right now.");
      setSavingReturn(false);
    }
  };

  if (loading) {
    return (
      <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
        <div className="app-card rounded-2xl p-6">
          <p className="text-sky-700 font-medium">Loading requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-12 h-12 rounded-xl bg-sky-500 text-white flex items-center justify-center shadow">
          <FaClipboardList size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-sky-700">Requests</h1>
          <p className="text-sm text-gray-500">
            Student requests sent for your listed equipments
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {stats.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActiveFilter(item.key)}
            className={`app-card rounded-2xl p-5 text-left transition ${
              activeFilter === item.key
                ? "border-sky-400 ring-2 ring-sky-100"
                : "border-sky-100 hover:border-sky-300"
            }`}
          >
            <p className="text-sm text-gray-500">{item.title}</p>
            <h2 className={`text-2xl font-bold ${item.valueClass}`}>
              {item.value}
            </h2>
            {item.helper ? (
              <p className="text-xs text-gray-400 mt-1">{item.helper}</p>
            ) : null}
          </button>
        ))}
      </div>

      <div className="app-card mb-6 rounded-2xl p-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student or equipment name..."
            className="flex-1 rounded-xl border border-sky-200 px-4 py-3 outline-none focus:ring-2 focus:ring-sky-200"
          />

          <select
            value={searchField}
            onChange={(e) => setSearchField(e.target.value)}
            className="rounded-xl border border-sky-200 px-4 py-3 outline-none focus:ring-2 focus:ring-sky-200 bg-white"
          >
            <option value="all">Search All</option>
            <option value="student">Student Name</option>
            <option value="equipment">Product Name</option>
          </select>

          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-xl border border-sky-200 px-4 py-3 text-sky-700 font-medium hover:bg-sky-50 transition"
          >
            Reset Filters
          </button>

          <button
            type="button"
            onClick={handleClearAllRequests}
            disabled={clearingAllRequests}
            className={`rounded-xl px-4 py-3 font-medium text-white transition ${
              clearingAllRequests
                ? "bg-rose-300 cursor-not-allowed"
                : "bg-rose-500 hover:bg-rose-600"
            }`}
          >
            {clearingAllRequests ? "Clearing..." : "Clear All Requests"}
          </button>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="app-card rounded-2xl p-8 text-center">
          <h3 className="text-lg font-semibold text-sky-700 mb-2">
            No requests yet
          </h3>
          <p className="text-sm text-gray-500">
            When students request your equipments, they will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-sky-700">
              {getFilterHeading()}
            </h2>
            <p className="text-sm text-gray-500">
              Showing {filteredRequests.length} request
              {filteredRequests.length === 1 ? "" : "s"}
            </p>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="app-card rounded-2xl p-8 text-center">
              <h3 className="text-lg font-semibold text-sky-700 mb-2">
                {getEmptyMessage()}
              </h3>
              <p className="text-sm text-gray-500">
                Select another box to view a different request status.
              </p>
            </div>
          ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filteredRequests.map((request) => {
            const isUpdatingCurrentRequest = updatingRequest.startsWith(
              `${request.id}:`
            );
            const requestedQuantity = Number(request.requestedQuantity || 1);
            const returnedQuantity = Number(request.returnedQuantity || 0);
            const damagedQuantity = Number(request.damagedQuantity || 0);
            const withStudentQuantity = Math.max(
              0,
              requestedQuantity - returnedQuantity - damagedQuantity
            );

            return (
              <div
                key={request.id}
                className="app-card rounded-2xl p-5"
              >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex gap-4">
                  <div className="w-20 h-20 rounded-xl bg-sky-50 border border-sky-100 overflow-hidden flex items-center justify-center">
                    {request.equipmentImage ? (
                      <img
                        src={request.equipmentImage}
                        alt={request.equipmentName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-sky-500 px-2 text-center">
                        No image
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                      Equipment
                    </p>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {request.equipmentName}
                    </h3>
                    <p className="text-sm text-gray-500">
                      Requested on {formatDate(request.requestedAt)}
                    </p>
                    <p className="text-sm text-sky-600 font-medium mt-1">
                      Quantity: {requestedQuantity}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusClasses(
                    request.status
                  )}`}
                >
                  {request.status || "pending"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-sky-50 rounded-xl p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">
                    Student
                  </p>
                  <p className="font-semibold text-gray-800">
                    {request.studentName || "Student"}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {request.studentBranch || "Branch not available"}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">
                    Contact
                  </p>
                  <p className="text-sm text-gray-700">
                    {request.studentEmail || "Email not available"}
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    {request.studentMobile || "Mobile not available"}
                  </p>
                </div>
              </div>

              {activeFilter === "approved" && request.status === "approved" ? (
                <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-100 p-4">
                  <p className="text-xs uppercase tracking-wide text-emerald-600 mb-1">
                    Taken By
                  </p>
                  <p className="font-semibold text-emerald-800">
                    {request.studentName || "Student"}
                  </p>
                  <p className="text-sm text-emerald-700 mt-1">
                    {request.studentBranch || "Branch not available"}
                  </p>
                  <p className="text-sm text-emerald-700 mt-1">
                    Equipment: {request.equipmentName || "Equipment"}
                  </p>
                  <p className="text-sm text-emerald-700 mt-1">
                    Taken: {requestedQuantity}
                  </p>
                  <p className="text-sm text-emerald-700 mt-1">
                    Returned: {returnedQuantity}
                  </p>
                  <p className="text-sm text-emerald-700 mt-1">
                    Damaged: {damagedQuantity}
                  </p>
                  <p className="text-sm text-emerald-700 mt-1">
                    With Student: {withStudentQuantity}
                  </p>
                  {request.returnUpdatedAt ? (
                    <p className="text-xs text-emerald-600 mt-2">
                      Updated on {formatDate(request.returnUpdatedAt)}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-4 pt-4 border-t border-sky-100">
                {request.status === "pending" ? (
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => handleStatusUpdate(request, "approved")}
                      disabled={isUpdatingCurrentRequest}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition ${
                        updatingRequest === `${request.id}:approved`
                          ? "bg-emerald-300 cursor-not-allowed"
                          : "bg-emerald-500 hover:bg-emerald-600"
                      }`}
                    >
                      {updatingRequest === `${request.id}:approved`
                        ? "Approving..."
                        : "Approve"}
                    </button>

                    <button
                      onClick={() => handleStatusUpdate(request, "rejected")}
                      disabled={isUpdatingCurrentRequest}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition ${
                        updatingRequest === `${request.id}:rejected`
                          ? "bg-rose-300 cursor-not-allowed"
                          : "bg-rose-500 hover:bg-rose-600"
                      }`}
                    >
                      {updatingRequest === `${request.id}:rejected`
                        ? "Rejecting..."
                        : "Reject"}
                    </button>
                  </div>
                ) : request.status === "approved" &&
                  activeFilter === "approved" ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openReturnModal(request)}
                      disabled={withStudentQuantity <= 0}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition ${
                        withStudentQuantity <= 0
                          ? "bg-slate-300 cursor-not-allowed"
                          : "bg-sky-500 hover:bg-sky-600"
                      }`}
                    >
                      {withStudentQuantity <= 0
                        ? "Return Completed"
                        : "Return"}
                    </button>

                    <p className="text-sm text-gray-500">
                      Approved on {formatDate(request.respondedAt)}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    This request was {request.status}
                    {request.respondedAt
                      ? ` on ${formatDate(request.respondedAt)}`
                      : ""}.
                  </p>
                )}
              </div>
              </div>
            );
          })}
        </div>
          )}
        </>
      )}

      {showReturnModal && selectedReturnRequest ? (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 px-4">
          <div className="app-card w-full max-w-lg rounded-2xl p-6">
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-sky-700">
                Return Equipment
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Update returned and damaged quantities for this approved request.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <div className="bg-sky-50 rounded-xl p-4">
                <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">
                  Student
                </p>
                <p className="font-semibold text-gray-800">
                  {selectedReturnRequest.studentName || "Student"}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedReturnRequest.studentBranch || "Branch not available"}
                </p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">
                  Equipment
                </p>
                <p className="font-semibold text-gray-800">
                  {selectedReturnRequest.equipmentName || "Equipment"}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Taken: {Number(selectedReturnRequest.requestedQuantity || 1)}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Already Returned:{" "}
                  {Number(selectedReturnRequest.returnedQuantity || 0)}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Already Damaged:{" "}
                  {Number(selectedReturnRequest.damagedQuantity || 0)}
                </p>
                <p className="text-sm text-sky-700 font-medium mt-1">
                  With Student:{" "}
                  {Math.max(
                    0,
                    Number(selectedReturnRequest.requestedQuantity || 1) -
                      Number(selectedReturnRequest.returnedQuantity || 0) -
                      Number(selectedReturnRequest.damagedQuantity || 0)
                  )}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-600 block mb-2">
                  Returned Quantity
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={returnForm.returnedQuantity}
                  onChange={(e) =>
                    handleReturnInputChange("returnedQuantity", e.target.value)
                  }
                  className="w-full rounded-xl border border-sky-200 px-4 py-3 outline-none focus:ring-2 focus:ring-sky-200"
                  placeholder="Enter returned quantity"
                  disabled={savingReturn}
                />
              </div>

              <div>
                <label className="text-sm text-gray-600 block mb-2">
                  Damaged Quantity
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={returnForm.damagedQuantity}
                  onChange={(e) =>
                    handleReturnInputChange("damagedQuantity", e.target.value)
                  }
                  className="w-full rounded-xl border border-sky-200 px-4 py-3 outline-none focus:ring-2 focus:ring-sky-200"
                  placeholder="Enter damaged quantity"
                  disabled={savingReturn}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={closeReturnModal}
                disabled={savingReturn}
                className="px-4 py-2 rounded-lg border border-sky-200 text-sky-700"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleReturnSubmit}
                disabled={savingReturn}
                className={`px-4 py-2 rounded-lg text-white font-semibold ${
                  savingReturn
                    ? "bg-sky-300 cursor-not-allowed"
                    : "bg-sky-500 hover:bg-sky-600"
                }`}
              >
                {savingReturn ? "Saving..." : "Save Return"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default RequestsPage;
