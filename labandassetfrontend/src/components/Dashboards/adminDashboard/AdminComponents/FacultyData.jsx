import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaEdit, FaTrash, FaEye, FaEyeSlash } from "react-icons/fa";

const FacultyPage = () => {
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    email: "",
    department: "",
    password: "",
    labNo: "",
    mobile: "",
    products: "",
    students: ""
  });

  // ✅ FETCH
  const fetchFaculty = async () => {
    const res = await axios.get("http://localhost:5000/users");
    const facultyOnly = res.data.filter(
      (user) => user.role === "faculty"
    );
    setFaculty(facultyOnly);
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  // ✅ INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // ✅ ADD
  const handleAddFaculty = async () => {
    const newFaculty = {
      ...formData,
      products: formData.products
        ? formData.products.split(",").map(p => p.trim())
        : [],
      students: Number(formData.students) || 0,
      role: "faculty"
    };

    await axios.post("http://localhost:5000/users", newFaculty);
    closeModal();
    fetchFaculty();
  };

  // ✅ EDIT OPEN
  const handleEdit = (item) => {
    setFormData({
      ...item,
      password: item.password || "",
      products: item.products?.join(", ") || ""
    });
    setIsEdit(true);
    setShowModal(true);
  };

  // ✅ UPDATE
  const handleUpdate = async () => {
    const updatedData = {
      ...formData,
      products: formData.products
        ? formData.products.split(",").map(p => p.trim())
        : [],
      students: Number(formData.students) || 0,
      role: "faculty"
    };

    await axios.put(
      `http://localhost:5000/users/${formData.id}`,
      updatedData
    );

    closeModal();
    fetchFaculty();
  };

  // ✅ DELETE WITH ALERT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this faculty?"
    );

    if (!confirmDelete) return;

    await axios.delete(`http://localhost:5000/users/${id}`);
    fetchFaculty();
  };

  // ✅ CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setIsEdit(false);
    setShowPassword(false);

    setFormData({
      id: "",
      name: "",
      email: "",
      department: "",
      password: "",
      labNo: "",
      mobile: "",
      products: "",
      students: ""
    });
  };

  // ✅ SEARCH
  const filteredData = faculty.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-[#0f051d] to-[#1a0933] p-6 text-white">

      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-2xl font-semibold">Faculty Data</h1>

        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-500 px-4 py-2 rounded-lg"
        >
          + Add Faculty
        </button>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search faculty..."
        className="w-[300px] mb-5 px-4 py-2 rounded-lg bg-[#140a2e]"
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Table */}
      <div className="bg-[#140a2e] rounded-xl p-4">
        <table className="w-full text-left">
          <thead className="text-gray-400 text-sm">
            <tr>
              <th>SL NO</th>
              <th>NAME</th>
              <th>EMAIL</th>
              <th>DEPARTMENT</th>
              <th>LAB</th>
              <th>MOBILE</th>
              <th>PRODUCTS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {filteredData.map((item, index) => (
              <tr key={item.id} className="border-t border-gray-700 text-sm">
                <td>{index + 1}</td>
                <td>{item.name}</td>
                <td>{item.email}</td>
                <td>{item.department}</td>
                <td>{item.labNo}</td>
                <td>{item.mobile}</td>
                <td>{item.products?.length || 0}</td>

                <td className="flex gap-3 items-center py-3">
                  <button onClick={() => handleEdit(item)}>
                    <FaEdit size={14} />
                  </button>

                  <button onClick={() => handleDelete(item.id)}>
                    <FaTrash size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
          <div className="bg-[#140a2e] p-6 rounded-xl w-[400px] space-y-3">

            <h2>{isEdit ? "Edit Faculty" : "Add Faculty"}</h2>

            {["name","email","password","department","labNo","mobile","products","students"].map((key) => (

              key === "password" ? (
                <div key={key} className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name={key}
                    value={formData[key]}
                    placeholder={key}
                    onChange={handleChange}
                    className="w-full p-2 rounded bg-[#1f1147] pr-10"
                  />

                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 cursor-pointer text-gray-400"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
              ) : (
                <input
                  key={key}
                  type="text"
                  name={key}
                  value={formData[key]}
                  placeholder={key}
                  onChange={handleChange}
                  className="w-full p-2 rounded bg-[#1f1147]"
                />
              )

            ))}

            <div className="flex justify-between">
              <button onClick={closeModal}>Cancel</button>

              <button
                onClick={isEdit ? handleUpdate : handleAddFaculty}
                className="bg-purple-500 px-3 py-1 rounded"
              >
                {isEdit ? "Update" : "Add"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default FacultyPage;