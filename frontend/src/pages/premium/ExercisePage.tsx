// src/pages/premium/ExercisePage.tsx

import React, { useEffect } from "react";
import { useUser } from "../../context/UserContext";
import Swal from "sweetalert2";

const ExercisePage: React.FC = () => {
  const { user } = useUser();

  useEffect(() => {
    if (user?.subscription !== "premium") {
      Swal.fire({
        icon: "warning",
        title: "Premium Gerekli",
        text: "Bu sayfa yalnızca premium üyeler içindir.",
      });
    }
  }, [user]);

  if (user?.subscription !== "premium") return null;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8">
      <h1 className="text-3xl font-bold mb-6">🏋️ Egzersiz & Diyet Planı</h1>
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-xl">
        <ul className="list-disc pl-6 space-y-2 text-lg">
          <li>🧘‍♀️ Pazartesi: Hafif kardiyo + yoga</li>
          <li>🥗 Salı: Yeşil sebze ağırlıklı beslenme</li>
          <li>🏋️‍♂️ Çarşamba: Full-body direnç çalışması</li>
          <li>🚶‍♂️ Perşembe: 5 km yürüyüş</li>
          <li>🍲 Cuma: Protein ağırlıklı menü</li>
          <li>🛌 Cumartesi: Dinlenme / meditasyon</li>
          <li>🍉 Pazar: Aralıklı oruç / meyve detoksu</li>
        </ul>
      </div>
    </div>
  );
};

export default ExercisePage;
