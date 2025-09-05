import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import Swal from "sweetalert2";
import "sweetalert2/src/sweetalert2.scss";
import "animate.css";

interface RegisterProps {
  onClose?: () => void;
}

interface RegisterResponse {
  message?: string;
  token?: string;
  user?: any;
}

const API_BASE =
  (import.meta as any)?.env?.VITE_API_BASE_URL || "https://api.saglikhub.com.tr/api";

const Register: React.FC<RegisterProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const [name, setName] = useState(""); // ✨ Yeni name state'i eklendi
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [validation, setValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  const [match, setMatch] = useState(false);
  const [formValid, setFormValid] = useState(false);

  useEffect(() => {
    const rules = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };
    setValidation(rules);
    const passwordsMatch = password === confirmPassword && password.length > 0;
    setMatch(passwordsMatch);
    const isValid =
      name.trim().length >= 2 &&
      !!email &&
      !!password &&
      passwordsMatch &&
      Object.values(rules).every(Boolean);
    setFormValid(isValid);
  }, [password, confirmPassword, email, name]); // ✨ name dependency'ye eklendi

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!Object.values(validation).every(Boolean)) {
      await Swal.fire({
        icon: "warning",
        title: "Şifre kuralları eksik",
        text: "Lütfen şifrenizin tüm kurallara uygun olduğundan emin olun.",
        showClass: { popup: "animate__animated animate__headShake" },
      });
      return;
    }

    try {
      Swal.fire({
        title: "İşleniyor...",
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => Swal.showLoading(),
      });

      // ÖNEMLİ: backend passwordConfirm bekliyor
      const res = await axios.post<RegisterResponse>(
        `${API_BASE}/auth/register`,
        {
          name, // ✨ name verisi buraya eklendi
          email: email.trim(),
          password,
          passwordConfirm: confirmPassword,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true, // cookie dönerse
        }
      );

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: res.data?.message || "Kayıt başarılı!",
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
        showClass: { popup: "animate__animated animate__fadeInDown" },
        hideClass: { popup: "animate__animated animate__fadeOutUp" },
      });

      onClose?.();
      navigate("/login");
    } catch (err: any) {
      if (err?.response) {
        console.log("REGISTER ERROR:", {
          status: err.response.status,
          headers: err.response.headers,
          data: err.response.data,
        });
      }
      const msg =
        err?.response?.data?.fieldErrors?.[0]?.message ||
        err?.response?.data?.message ||
        err?.message ||
        "Bu e-posta zaten kayıtlı veya başka bir hata oluştu.";

      Swal.fire({
        icon: "error",
        title: "Kayıt başarısız!",
        text: msg,
        showClass: { popup: "animate__animated animate__shakeX" },
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md transition-all"
      >
        <h2 className="text-3xl font-bold mb-6 text-center">Kayıt Ol</h2>

        {/* ✨ name input'u buraya eklendi */}
        <label className="block mb-2" htmlFor="name">
          Adınız
        </label>
        <input
          type="text"
          id="name"
          className="w-full mb-4 p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoComplete="name"
        />
        {name && name.trim().length < 2 && (
          <p className="text-red-500 text-sm mb-4">
            Ad en az 2 karakter olmalı.
          </p>
        )}

        <label className="block mb-2" htmlFor="email">
          E-posta
        </label>
        <input
          type="email"
          id="email"
          className="w-full mb-4 p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />

        <label className="block mb-2" htmlFor="password">
          Şifre
        </label>
        <div className="relative mb-2">
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            className="w-full p-3 pr-10 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
          <span
            className="absolute inset-y-0 right-3 flex items-center text-gray-400 cursor-pointer"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </span>
        </div>

        <ul className="text-sm mt-2 mb-4 space-y-1">
          <li className={validation.length ? "text-green-500" : "text-red-400"}>
            • En az 8 karakter
          </li>
          <li
            className={validation.uppercase ? "text-green-500" : "text-red-400"}
          >
            • En az 1 büyük harf
          </li>
          <li
            className={validation.lowercase ? "text-green-500" : "text-red-400"}
          >
            • En az 1 küçük harf
          </li>
          <li className={validation.number ? "text-green-500" : "text-red-400"}>
            • En az 1 rakam
          </li>
          <li
            className={validation.special ? "text-green-500" : "text-red-400"}
          >
            • En az 1 özel karakter
          </li>
        </ul>

        <label className="block mb-2" htmlFor="confirmPassword">
          Şifre Tekrar
        </label>
        <div className="relative mb-4">
          <input
            type={showConfirmPassword ? "text" : "password"}
            id="confirmPassword"
            className="w-full p-3 pr-10 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
          <span
            className="absolute inset-y-0 right-3 flex items-center text-gray-400 cursor-pointer"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </span>
        </div>

        {!match && confirmPassword && (
          <p className="text-red-500 text-sm mb-4">Şifreler eşleşmiyor.</p>
        )}

        <button
          type="submit"
          disabled={!formValid}
          className={`w-full py-3 rounded-lg font-semibold ${
            formValid
              ? "bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white"
              : "bg-gray-600 text-gray-400 cursor-not-allowed"
          } transition-all duration-300`}
        >
          Kayıt Ol
        </button>
      </form>
    </div>
  );
};

export default Register;
