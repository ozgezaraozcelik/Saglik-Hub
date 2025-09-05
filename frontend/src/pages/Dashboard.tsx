import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext"; // 👈 context'i dahil et

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useUser(); // 👈 kullanıcıyı al

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-white bg-gray-900">
      <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
      <p className="text-lg">Giriş başarılı! Bu korumalı bir sayfadır.</p>

      {user && (
        <div className="mt-6 bg-gray-800 p-4 rounded shadow w-full max-w-md text-left">
          <h2 className="text-xl font-semibold mb-2">Kullanıcı Bilgileri</h2>
          <p>
            <strong>Email:</strong> {user.email}
          </p>
          <p>
            <strong>Token:</strong> {user.token.substring(0, 20)}...
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
