import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import { Eye, EyeOff } from "lucide-react"; // 👁️ Göz ikonları

const ChangePassword = () => {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [validation, setValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  const [match, setMatch] = useState(false);
  const [formValid, setFormValid] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const rules = {
      length: newPassword.length >= 8,
      uppercase: /[A-Z]/.test(newPassword),
      lowercase: /[a-z]/.test(newPassword),
      number: /[0-9]/.test(newPassword),
      special: /[^A-Za-z0-9]/.test(newPassword),
    };

    setValidation(rules);
    setMatch(newPassword === confirmPassword);

    const isValid =
      Object.values(rules).every(Boolean) &&
      newPassword === confirmPassword &&
      !!currentPassword;

    setFormValid(isValid);
  }, [newPassword, confirmPassword, currentPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("❌ Kullanıcı oturumu bulunamadı.");
        return;
      }

      await api.post(
        "/api/user/change-password",
        {
          currentPassword,
          newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("✅ Şifreniz başarıyla güncellendi.");

      setTimeout(() => {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setMessage("");
        navigate("/login");
      }, 2000);
    } catch (err: any) {
      if (err.response && err.response.data?.message) {
        setMessage("❌ " + err.response.data.message);
      } else {
        setMessage("❌ Sunucu hatası oluştu.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-gray-800 p-8 rounded-xl max-w-md w-full shadow-lg"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">
          🔒 Şifre Değiştir
        </h2>

        {message && <p className="text-center text-sm mb-4">{message}</p>}

        {/* Mevcut Şifre */}
        <div className="mb-4">
          <label className="block mb-1">Mevcut Şifre</label>
          <div className="relative">
            <input
              type={showCurrent ? "text" : "password"}
              className="w-full p-2 pr-10 rounded bg-gray-700"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <span
              className="absolute right-3 top-2.5 cursor-pointer text-gray-400"
              onClick={() => setShowCurrent((prev) => !prev)}
            >
              {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
          </div>
        </div>

        {/* Yeni Şifre */}
        <div className="mb-4">
          <label className="block mb-1">Yeni Şifre</label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              className="w-full p-2 pr-10 rounded bg-gray-700"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <span
              className="absolute right-3 top-2.5 cursor-pointer text-gray-400"
              onClick={() => setShowNew((prev) => !prev)}
            >
              {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
          </div>
          <ul className="text-sm mt-2 text-red-400">
            {!validation.length && <li>• En az 8 karakter</li>}
            {!validation.uppercase && <li>• En az 1 büyük harf</li>}
            {!validation.lowercase && <li>• En az 1 küçük harf</li>}
            {!validation.number && <li>• En az 1 rakam</li>}
            {!validation.special && <li>• En az 1 özel karakter</li>}
          </ul>
        </div>

        {/* Yeni Şifre (Tekrar) */}
        <div className="mb-4">
          <label className="block mb-1">Yeni Şifre (Tekrar)</label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              className="w-full p-2 pr-10 rounded bg-gray-700"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <span
              className="absolute right-3 top-2.5 cursor-pointer text-gray-400"
              onClick={() => setShowConfirm((prev) => !prev)}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
          </div>
          {!match && confirmPassword && (
            <p className="text-red-500 text-sm mt-1">Şifreler eşleşmiyor.</p>
          )}
        </div>

        <button
          type="submit"
          disabled={!formValid}
          className={`w-full py-2 rounded font-semibold ${
            formValid
              ? "bg-gradient-to-r from-blue-500 to-green-500 text-white hover:from-blue-600 hover:to-green-600"
              : "bg-gray-600 text-gray-400 cursor-not-allowed"
          }`}
        >
          Şifreyi Güncelle
        </button>
      </form>
    </div>
  );
};

export default ChangePassword;
