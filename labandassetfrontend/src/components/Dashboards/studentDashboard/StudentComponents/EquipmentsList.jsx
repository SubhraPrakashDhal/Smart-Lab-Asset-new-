import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaSearch } from "react-icons/fa";
import { toast } from "react-toastify";
import { useTheme } from "../../../../theme/ThemeContext";

const EquipmentsList = () => {
  const { isDark } = useTheme();
  const [equipments, setEquipments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [requests, setRequests] = useState([]);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [requestQuantities, setRequestQuantities] = useState({});
  const [search, setSearch] = useState("");
  const [sendingRequestId, setSendingRequestId] = useState("");

  // 🔥 FETCH DATA
  const fetchData = async () => {
    const token = localStorage.getItem("token");
    const studentId = token?.split("_")[1] || "";

    const [eqRes, userRes, requestRes] = await Promise.all([
      axios.get("http://localhost:5000/equipments"),
      axios.get("http://localhost:5000/users"),
      axios.get("http://localhost:5000/requests").catch(() => ({ data: [] })),
    ]);

    const facultyOnly = userRes.data.filter((u) => u.role === "faculty");
    const loggedInStudent =
      userRes.data.find((u) => u.id === studentId && u.role === "student") ||
      null;

    setEquipments(eqRes.data);
    setFaculty(facultyOnly);
    setRequests(Array.isArray(requestRes.data) ? requestRes.data : []);
    setCurrentStudent(loggedInStudent);
    setRequestQuantities(
      eqRes.data.reduce((acc, item) => {
        acc[item.id] = "";
        return acc;
      }, {})
    );
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🔥 GET FACULTY NAME BY LAB MATCH
  const getFacultyById = (facultyId) => {
    return (
      faculty.find((f) => f.id === facultyId) || {
        name: "Unknown",
        department: "Unknown",
      }
    );
  };

  // 🔍 SEARCH FILTER
  const filteredData = equipments.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  // 🔥 REQUEST BUTTON
  const hasPendingRequest = (equipmentId) => {
    if (!currentStudent) return false;

    return requests.some(
      (request) =>
        request.studentId === currentStudent.id &&
        request.equipmentId === equipmentId &&
        request.status === "pending"
    );
  };

  const handleQuantityChange = (equipmentId, available, value) => {
    const digitsOnly = value.replace(/\D/g, "");

    if (digitsOnly === "") {
      setRequestQuantities((prev) => ({
        ...prev,
        [equipmentId]: "",
      }));
      return;
    }

    const nextQuantity = Number(digitsOnly);

    if (nextQuantity > Number(available)) {
      toast.error("Quantity exceeded available stock.");
      return;
    }

    setRequestQuantities((prev) => ({
      ...prev,
      [equipmentId]: String(nextQuantity),
    }));
  };

  const handleRequest = async (item) => {
    if (!currentStudent) {
      toast.error("Student details not found. Please login again.");
      return;
    }

    if (!item.facultyId) {
      toast.error("Faculty details are missing for this equipment.");
      return;
    }

    if (Number(item.available) <= 0) {
      toast.error("This equipment is currently unavailable.");
      return;
    }

    if (hasPendingRequest(item.id)) {
      toast.info("You have already requested this equipment.");
      return;
    }

    const selectedQuantity = Number(requestQuantities[item.id] || 0);

    if (!selectedQuantity || selectedQuantity < 1) {
      toast.error("Please enter a valid quantity.");
      return;
    }

    if (selectedQuantity > Number(item.available)) {
      toast.error("Requested quantity exceeds available stock.");
      return;
    }

    const requestPayload = {
      id: `req_${Date.now()}`,
      equipmentId: item.id,
      equipmentName: item.name,
      equipmentImage: item.image || item.imageLink || "",
      requestedQuantity: selectedQuantity,
      facultyId: item.facultyId,
      studentId: currentStudent.id,
      studentName: currentStudent.fullName || currentStudent.name || "Student",
      studentEmail: currentStudent.email || "",
      studentMobile: currentStudent.mobile || "",
      studentBranch: currentStudent.branch || "",
      status: "pending",
      requestedAt: new Date().toISOString(),
    };

    try {
      setSendingRequestId(item.id);
      await axios.post("http://localhost:5000/requests", requestPayload);
      setRequests((prev) => [requestPayload, ...prev]);
      setRequestQuantities((prev) => ({
        ...prev,
        [item.id]: "",
      }));

      toast.success("Request sent successfully!", {
        position: "top-right",
        autoClose: 2000,
      });
    } catch (error) {
      toast.error("Unable to send request right now.");
    } finally {
      setSendingRequestId("");
    }
  };

  return (
    <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>

      {/* 🔥 HEADER */}
      <h1 className="text-2xl font-bold text-[#7C3AED] mb-4">
        Equipments
      </h1>

      {/* 🔍 SEARCH */}
      <div className="app-card-soft mb-6 flex w-full max-w-sm items-center gap-2 rounded-lg px-4 py-2">
        <FaSearch className="text-gray-500" />
        <input
          type="text"
          placeholder="Search equipment..."
          className="w-full bg-transparent outline-none"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* 🧾 CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        {filteredData.map((item) => {
          const fac = getFacultyById(item.facultyId);
          const selectedQuantity = requestQuantities[item.id] || "";
          const alreadyRequested = hasPendingRequest(item.id);
          const isUnavailable = Number(item.available) <= 0;
          const isSending = sendingRequestId === item.id;
          const buttonDisabled =
            !currentStudent || isUnavailable || alreadyRequested || isSending;

          let buttonLabel = "Request";

          if (!currentStudent) {
            buttonLabel = "Loading...";
          } else if (isSending) {
            buttonLabel = "Sending...";
          } else if (alreadyRequested) {
            buttonLabel = "Requested";
          } else if (isUnavailable) {
            buttonLabel = "Unavailable";
          }

          return (
            <div
              key={item.id}
               className="app-card rounded-2xl border p-4 transition hover:shadow-xl"
            >

              {/* 📸 IMAGE */}
              <div className="app-card-soft mb-3 flex h-40 w-full items-center justify-center rounded-lg">
                <img
                  src={
                    item.image ||
                    item.imageLink ||
                    `https://source.unsplash.com/300x200/?${item.name}`
                  }
                  alt={item.name}
                  className="h-full object-contain"
                />
              </div>

              {/* 📌 NAME */}
              <h2 className="text-lg font-semibold text-gray-800">
                {item.name}
              </h2>

              {/* 👨‍🏫 FACULTY */}
              <p className="text-sm text-gray-500">
                Faculty: {fac.name}
              </p>

              {/* 🏫 BRANCH */}
              <p className="text-sm text-gray-500">
                Department: {fac.department}
              </p>

              {/* 📦 QUANTITY */}
              <p className="text-sm text-gray-500 mb-3">
                Available: {item.available}
              </p>

              <div className="mb-3">
                <label className="text-sm text-gray-500 block mb-1">
                  Request Quantity
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={selectedQuantity}
                  onChange={(e) =>
                    handleQuantityChange(item.id, item.available, e.target.value)
                  }
                  disabled={!currentStudent || alreadyRequested || isSending || isUnavailable}
                  className="app-input h-10 w-full rounded-lg px-3 text-sm outline-none focus:ring-2 focus:ring-purple-300 disabled:opacity-70"
                />
              </div>

              {/* 🔥 REQUEST BUTTON */}
              <button
                onClick={() => handleRequest(item)}
                disabled={buttonDisabled}
                className={`w-full py-2 rounded-lg text-white transition ${
                  buttonDisabled
                    ? "bg-purple-300 cursor-not-allowed"
                    : "bg-[#7C3AED] hover:bg-purple-700"
                }`}
              >
                {buttonLabel}
              </button>

            </div>
          );
        })}

      </div>
    </div>
  );
};

export default EquipmentsList;
