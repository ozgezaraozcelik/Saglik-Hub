import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { Eye, EyeOff } from "lucide-react";
import Swal from "sweetalert2";
import "animate.css";
import api from "../lib/api";

interface LoginProps {
  onClose?: () => void;
  onPageChange?: (page: string) => void;
}

interface LoginResponse {
  token: string;
}

const Login: React.FC<LoginProps> = ({ onClose, onPageChange }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useUser();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      Swal.fire({
        title: "Giriş yapılıyor...",
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const res = await api.post<LoginResponse>(
        "/api/auth/login",
        { email, password }
      );

      const token = res.data.token;
      const decoded = JSON.parse(atob(token.split(".")[1]));

      const role = decoded.role || "user";
      const subscription = decoded.subscription || "free";
      const userEmail = decoded.email || email;

      login({ email: userEmail, token, role, subscription });
      localStorage.setItem("token", token);

      setError("");

      await Swal.fire({
        icon: "success",
        title: "🎉 Giriş başarılı",
        text: `${userEmail} ile giriş yaptınız.`,
        showClass: {
          popup: "animate__animated animate__fadeInDown",
        },
        hideClass: {
          popup: "animate__animated animate__fadeOutUp",
        },
        timer: 2000,
        showConfirmButton: false,
      });

      onPageChange?.("home");
      if (onClose) onClose();

      navigate("/");
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Giriş başarısız",
        text: "E-posta veya şifre yanlış.",
        showClass: {
          popup: "animate__animated animate__shakeX",
        },
        hideClass: {
          popup: "animate__animated animate__fadeOut",
        },
      });

      setError("Giriş başarısız. Bilgileri kontrol edin.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Giriş Yap</h2>

        {error && (
          <div className="mb-4 text-red-500 font-semibold text-center">
            {error}
          </div>
        )}

        <label className="block mb-2" htmlFor="email">
          E-posta
        </label>
        <input
          type="email"
          id="email"
          className="w-full mb-4 p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label className="block mb-2" htmlFor="password">
          Şifre
        </label>
        <div className="relative mb-6">
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            className="w-full p-2 pr-10 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <span
            className="absolute inset-y-0 right-3 flex items-center text-gray-400 cursor-pointer"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </span>
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white font-semibold py-2 rounded transition"
        >
          Giriş Yap
        </button>
      </form>
    </div>
  );
};

export default Login;
