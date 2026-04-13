import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaEdit, FaTrash } from "react-icons/fa";
import { QRCodeCanvas } from "qrcode.react";
import { IoMdCloseCircleOutline } from "react-icons/io";

const Equipmentsdata = () => {
  const [equipments, setEquipments] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [facultyId, setFacultyId] = useState('');

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const parts = token.split('_');
        const id = parts[1];
        if (id && id !== 'admin') {
          setFacultyId(id);
        }
      } catch (err) {
        console.error('Parse token failed:', err);
      }
    }
  }, []);

  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedQR, setSelectedQR] = useState("");

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    total: "",
    available: "",
    taken: "",
    image: ""
  });

  // ✅ FETCH
  const fetchEquipments = async () => {
    if (!facultyId) return;
    const res = await axios.get(`http://localhost:5000/equipments?facultyId=${facultyId}`);
    setEquipments(res.data);
  };

  useEffect(() => {
    if (facultyId) fetchEquipments();
  }, [facultyId]);

  // ✅ INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // ✅ IMAGE
  const handleImage = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onloadend = () => {
      setFormData({ ...formData, image: reader.result });
    };

    if (file) reader.readAsDataURL(file);
  };

  // ✅ ADD (FIXED)
  const handleAdd = async () => {
    if (!formData.name || !formData.total) {
      alert("Please fill required fields");
      return;
    }

    const newData = {
      ...formData,
      facultyId: facultyId || '',
      id: `equip_${Date.now()}`, // ✅ important fix
      total: Number(formData.total || 0),
      available: Number(formData.available || 0),
      taken: Number(formData.taken || 0)
    };

    await axios.post("http://localhost:5000/equipments", newData);

    closeModal();
    fetchEquipments();
  };

  // ✅ EDIT
  const handleEdit = (item) => {
    setFormData(item);
    setIsEdit(true);
    setShowModal(true);
  };

  // ✅ UPDATE (FIXED)
  const handleUpdate = async () => {
    const updatedData = {
      ...formData,
      facultyId: facultyId || '',
      total: Number(formData.total || 0),
      available: Number(formData.available || 0),
      taken: Number(formData.taken || 0)
    };

    await axios.put(
      `http://localhost:5000/equipments/${formData.id}`,
      updatedData
    );

    closeModal();
    fetchEquipments();
  };

  // ✅ DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this equipment?")) return;

    await axios.delete(`http://localhost:5000/equipments/${id}`);
    fetchEquipments();
  };

  // ✅ QR OPEN
  const handleOpenQR = (item) => {
    setSelectedQR(`equipment-${item.id}`);
    setShowQRModal(true);
  };

  // ✅ PRINT QR
  const handlePrintQR = () => {
    const printWindow = window.open("", "_blank");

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

  // ✅ CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setIsEdit(false);
    setFormData({
      id: "",
      name: "",
      total: "",
      available: "",
      taken: "",
      image: ""
    });
  };

  // ✅ FILTER
  const filtered = equipments.filter((e) =>
    e.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-sky-100 via-white to-sky-50 text-gray-800">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-2xl font-semibold text-sky-700">Equipments</h1>

        <button
          onClick={() => setShowModal(true)}
          className="bg-sky-500 text-white px-4 py-2 rounded-lg shadow"
        >
          + Add Equipment
        </button>
      </div>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search equipment..."
        onChange={(e) => setSearch(e.target.value)}
        className="w-[300px] mb-5 px-4 py-2 rounded-lg border border-sky-200 bg-white"
      />

      {/* TABLE */}
      <div className="bg-white p-4 rounded-xl shadow border border-sky-100">
        <table className="w-full text-left">
          <thead className="text-gray-500 text-sm  ">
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
            {filtered.map((item, i) => (
              <tr key={item.id} className="border-t text-sm">
                <td>{i + 1}</td>

                <td>
  {(item.image || item.imageLink) && (
    <div className="flex pt-2 ">
      <img
        src={item.image || item.imageLink}
        alt=""
        className="w-[80px] h-[80px] object-center rounded-lg border"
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
                    className="cursor-pointer hover:scale-105 transition"
                  >
                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=40x40&data=equipment-${item.id}`} alt="QR" className="border rounded" />
                  </div>
                </td>

                <td className=" text-lg  ">
                 
                  <div className="flex gap-4 pl-4">
                    <button onClick={() => handleEdit(item)} className="hover:text-sky-600">
                    <FaEdit />
                  </button>

                  <button onClick={() => handleDelete(item.id)} className="hover:text-red-500">
                    <FaTrash />
                  </button>
                  </div>
                
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-xl w-[420px] space-y-3 shadow-lg">

            <h2 className="text-sky-700 font-semibold">
              {isEdit ? "Update Equipment" : "Add Equipment"}
            </h2>

           <input name="name" value={formData.name} onChange={handleChange} placeholder="Name" className="w-full p-2 border rounded" />
           <input name="total" value={formData.total} onChange={handleChange} placeholder="Total" className="w-full p-2 border rounded" />
<input name="available" value={formData.available} onChange={handleChange} placeholder="Available" className="w-full p-2 border rounded" />

{/* 🔥 IMAGE FILE */}
<input type="file"  onChange={handleImage} />
{/* 🔥 IMAGE LINK (NEW FIELD) */}
<input name="imageLink" value={formData.imageLink || ""} onChange={handleChange} placeholder="Paste Image URL (optional)" className="w-full p-2 border rounded"/>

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

      {/* QR MODAL */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-xl w-[300px] text-center shadow-lg">
            <div className="w-full flex justify-end "> 
              <button
              onClick={() => setShowQRModal(false)}
              className="block mt-2 text-red-500"
            >
              <IoMdCloseCircleOutline size={25} />
            </button>

            </div>
            <h2 className="text-sky-700 font-semibold mb-3">Equipment QR</h2>

            <div className="w-full h-[50%] flex justify-center items-center">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${selectedQR}`} alt="QR" />
            </div>

            <button
              onClick={handlePrintQR}
              className="bg-sky-500 text-white px-4 py-1 rounded mt-4"
            >
              Print
            </button>


          </div>
        </div>
      )}

    </div>
  );
};

export default Equipmentsdata;