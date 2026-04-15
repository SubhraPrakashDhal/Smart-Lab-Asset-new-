import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaEdit, FaTrash } from "react-icons/fa";
import { IoMdCloseCircleOutline } from "react-icons/io";
import { toast } from "react-toastify";
import { useTheme } from "../../../../theme/ThemeContext";

const FacultyEquipmentsPage = () => {
  const { isDark } = useTheme();
  const [equipments, setEquipments] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [facultyId, setFacultyId] = useState("");
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedQR, setSelectedQR] = useState("");
  const [clearingAllEquipments, setClearingAllEquipments] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    total: "",
    available: "",
    taken: "",
    image: "",
    imageLink: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    try {
      const parts = token.split("_");
      const id = parts[1];

      if (id && id !== "admin") {
        setFacultyId(id);
      }
    } catch (error) {
      console.error("Parse token failed:", error);
    }
  }, []);

  useEffect(() => {
    if (!facultyId) return;

    let isMounted = true;

    const fetchEquipments = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/equipments?facultyId=${facultyId}`
        );

        if (isMounted) {
          setEquipments(res.data);
        }
      } catch (error) {
        console.error("Fetch equipments failed:", error);
        if (isMounted) {
          setEquipments([]);
        }
      }
    };

    const handleWindowFocus = () => {
      fetchEquipments();
    };

    fetchEquipments();
    const intervalId = setInterval(fetchEquipments, 5000);
    window.addEventListener("focus", handleWindowFocus);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [facultyId]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, image: reader.result }));
    };

    reader.readAsDataURL(file);
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEdit(false);
    setFormData({
      id: "",
      name: "",
      total: "",
      available: "",
      taken: "",
      image: "",
      imageLink: "",
    });
  };

  const handleAdd = async () => {
    if (!formData.name || !formData.total) {
      alert("Please fill required fields");
      return;
    }

    const newData = {
      ...formData,
      facultyId,
      id: `equip_${Date.now()}`,
      total: Number(formData.total || 0),
      available: Number(formData.available || 0),
      taken: Number(formData.taken || 0),
    };

    await axios.post("http://localhost:5000/equipments", newData);

    closeModal();
    setEquipments((prev) => [...prev, newData]);
  };

  const handleEdit = (item) => {
    setFormData({
      ...item,
      imageLink: item.imageLink || "",
    });
    setIsEdit(true);
    setShowModal(true);
  };

  const handleUpdate = async () => {
    const updatedData = {
      ...formData,
      facultyId,
      total: Number(formData.total || 0),
      available: Number(formData.available || 0),
      taken: Number(formData.taken || 0),
    };

    await axios.put(
      `http://localhost:5000/equipments/${formData.id}`,
      updatedData
    );

    closeModal();
    setEquipments((prev) =>
      prev.map((item) => (item.id === formData.id ? updatedData : item))
    );
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this equipment?")) return;

    await axios.delete(`http://localhost:5000/equipments/${id}`);
    setEquipments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleOpenQR = (item) => {
    setSelectedQR(`equipment-${item.id}`);
    setShowQRModal(true);
  };

  const handlePrintQR = () => {
    const printWindow = window.open("", "_blank");

    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <body style="display:flex;justify-content:center;align-items:center;height:100vh;">
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${selectedQR}" />
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.print();
  };

  const handleResetSearch = () => {
    setSearch("");
  };

  const handleClearAllEquipments = async () => {
    if (equipments.length === 0) {
      toast.info("No equipments available to clear.");
      return;
    }

    const isConfirmed = window.confirm(
      "Are you sure you want to delete all equipments from this page?"
    );

    if (!isConfirmed) return;

    try {
      setClearingAllEquipments(true);

      await Promise.all(
        equipments.map((item) =>
          axios.delete(`http://localhost:5000/equipments/${item.id}`)
        )
      );

      setEquipments([]);
      setSearch("");
      toast.success("All equipments cleared successfully.");
    } catch (error) {
      toast.error("Unable to clear all equipments right now.");
    } finally {
      setClearingAllEquipments(false);
    }
  };

  const filtered = equipments.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase())
  );
  const modalOverlayClass =
    "fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm";

  return (
    <div className={`app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-sky-700">Equipments</h1>

        <button
          onClick={() => setShowModal(true)}
          className="rounded-lg bg-sky-500 px-4 py-2 text-white shadow"
        >
          + Add Equipment
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          type="text"
          value={search}
          placeholder="Search equipment..."
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-[300px] px-4 py-2 rounded-lg border border-sky-200 bg-white"
        />

        <button
          type="button"
          onClick={handleResetSearch}
          className="px-4 py-2 rounded-lg border border-sky-200 bg-white text-sky-700 font-medium hover:bg-sky-50 transition"
        >
          Reset Search
        </button>

        <button
          type="button"
          onClick={handleClearAllEquipments}
          disabled={clearingAllEquipments}
          className={`px-4 py-2 rounded-lg text-white font-medium transition ${
            clearingAllEquipments
              ? "bg-rose-300 cursor-not-allowed"
              : "bg-rose-500 hover:bg-rose-600"
          }`}
        >
          {clearingAllEquipments ? "Clearing..." : "Clear All Equipments"}
        </button>
      </div>

      <div className="space-y-4 lg:hidden">
        {filtered.length > 0 ? (
          filtered.map((item) => (
            <div key={item.id} className="app-card rounded-2xl p-4">
              <div className="flex items-start gap-4">
                {(item.image || item.imageLink) ? (
                  <img
                    src={item.image || item.imageLink}
                    alt={item.name}
                    className="h-20 w-20 rounded-xl border object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-dashed text-xs text-gray-400">
                    No image
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold text-sky-700">{item.name}</h2>
                  <div className="mt-2 grid gap-1 text-sm text-gray-500">
                    <p>Total: {item.total}</p>
                    <p>Available: {item.available}</p>
                    <p>Taken: {item.taken}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleOpenQR(item)}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  View QR
                </button>

                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-100"
                >
                  <FaEdit />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                >
                  <FaTrash />
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="app-card rounded-2xl px-4 py-6 text-center text-sm text-gray-400">
            No equipments match your current search.
          </div>
        )}
      </div>

      <div className="hidden lg:block">
        <div className="app-card overflow-x-auto rounded-xl p-4">
          <table className="min-w-[980px] w-full text-left">
            <thead className="text-gray-500 text-sm">
              <tr>
                <th>SL NO</th>
                <th>IMAGE</th>
                <th>NAME</th>
                <th>TOTAL</th>
                <th>AVAILABLE</th>
                <th>TAKEN</th>
                <th>QR</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length > 0 ? (
                filtered.map((item, i) => (
                  <tr key={item.id} className="border-t text-sm">
                    <td>{i + 1}</td>

                    <td>
                      {(item.image || item.imageLink) && (
                        <div className="flex pt-2">
                          <img
                            src={item.image || item.imageLink}
                            alt={item.name}
                            className="h-[80px] w-[80px] rounded-lg border object-center"
                          />
                        </div>
                      )}
                    </td>

                    <td>{item.name}</td>
                    <td>{item.total}</td>
                    <td>{item.available}</td>
                    <td>{item.taken}</td>

                    <td>
                      <div
                        onClick={() => handleOpenQR(item)}
                        className="cursor-pointer transition hover:scale-105"
                      >
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=40x40&data=equipment-${item.id}`}
                          alt="QR"
                          className="rounded border"
                        />
                      </div>
                    </td>

                    <td className="text-lg">
                      <div className="flex gap-4 pl-4">
                        <button
                          onClick={() => handleEdit(item)}
                          className="hover:text-sky-600"
                        >
                          <FaEdit />
                        </button>

                        <button
                          onClick={() => handleDelete(item.id)}
                          className="hover:text-red-500"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="py-6 text-center text-sm text-gray-400">
                    No equipments match your current search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className={modalOverlayClass}>
          <div className="app-card w-full max-w-[420px] space-y-3 rounded-xl p-6">
            <h2 className="text-sky-700 font-semibold">
              {isEdit ? "Update Equipment" : "Add Equipment"}
            </h2>

            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Name"
              className="app-input w-full rounded p-2"
            />
            <input
              name="total"
              value={formData.total}
              onChange={handleChange}
              placeholder="Total"
              className="app-input w-full rounded p-2"
            />
            <input
              name="available"
              value={formData.available}
              onChange={handleChange}
              placeholder="Available"
              className="app-input w-full rounded p-2"
            />

            <input type="file" onChange={handleImage} />
            <input
              name="imageLink"
              value={formData.imageLink}
              onChange={handleChange}
              placeholder="Paste Image URL (optional)"
              className="app-input w-full rounded p-2"
            />

            <div className="flex justify-between">
              <button onClick={closeModal}>Cancel</button>

              <button
                onClick={isEdit ? handleUpdate : handleAdd}
                className="bg-sky-500 text-white px-3 py-1 rounded"
              >
                {isEdit ? "Update" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showQRModal && (
        <div className={modalOverlayClass}>
          <div className="app-card h-[300px] w-full max-w-[300px] rounded-lg text-center">
            <div className="w-full flex justify-end">
              <button
                onClick={() => setShowQRModal(false)}
                className="block pr-2 mt-2 text-red-500"
              >
                <IoMdCloseCircleOutline size={25} />
              </button>
            </div>

            <h2 className="text-sky-700 font-semibold mb-5">Equipment QR</h2>

            <div className="w-full h-[50%] flex justify-center items-center">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${selectedQR}`}
                alt="QR"
              />
            </div>

            <button
              onClick={handlePrintQR}
              className="bg-sky-500 text-white px-4 py-1 rounded mt-6"
            >
              Print
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyEquipmentsPage;
