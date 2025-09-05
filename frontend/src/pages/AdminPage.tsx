import React, { useEffect, useState } from "react";
import { useUser } from "../context/UserContext";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
const API_BASE =
  (import.meta as any)?.env?.VITE_API_BASE_URL || "https://api.saglikhub.com.tr";

interface UserItem {
  _id?: string;
  id?: string;
  email: string;
  role: string;
  subscription?: string; // 'premium' | 'free'
  premium?: boolean; // bazı backend'ler boolean döndürebilir
}

const getId = (u: UserItem) => u._id || u.id || "";

const AdminPage: React.FC = () => {
  const { user, logout } = useUser();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Kullanıcı/rol kontrolü
  const isAdmin = String(user?.role || "").toLowerCase() === "admin";

  useEffect(() => {
    if (!user?.token || !isAdmin) return;

    const fetchUsers = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/admin/users`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });

        if (res.status === 401) {
          throw new Error(
            "Oturum geçersiz veya süresi doldu (401). Yeniden giriş yapın."
          );
        }
        if (res.status === 403) {
          throw new Error("Admin yetkiniz yok (403).");
        }
        if (!res.ok) {
          throw new Error(`Sunucu hatası: ${res.status}`);
        }

        const data = await res.json();

        // API iki farklı formatta dönebilir: [] veya { users: [] } veya { data: [] }
        const list: UserItem[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.users)
          ? data.users
          : Array.isArray(data?.data)
          ? data.data
          : [];

        // Alanları normalize et
        const normalized = list.map((x: any) => ({
          _id: x._id ?? x.id ?? x.userId ?? "",
          id: x.id ?? x._id ?? x.userId ?? "",
          email: x.email ?? "",
          role: x.role ?? "",
          subscription:
            x.subscription ??
            (typeof x.premium === "boolean"
              ? x.premium
                ? "premium"
                : "free"
              : "free"),
        }));

        setUsers(normalized);
        setError("");
      } catch (err: any) {
        setUsers([]);
        setError(err?.message || "Bir hata oluştu");
      }
    };

    fetchUsers();
  }, [user?.token, isAdmin]);

  const togglePremium = async (userId: string, currentStatus?: string) => {
    if (!userId) return setError("Kullanıcı ID bulunamadı");
    try {
      const res = await fetch(`${API_BASE}/api/admin/users/${userId}/premium`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${user?.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ premium: currentStatus !== "premium" }),
      });

      if (res.status === 401) throw new Error("Oturum geçersiz (401).");
      if (res.status === 403) throw new Error("Yetkiniz yok (403).");
      if (!res.ok) throw new Error("Premium durumu güncellenemedi");

      setUsers((prev) =>
        prev.map((u) =>
          getId(u) === userId
            ? {
                ...u,
                subscription: currentStatus === "premium" ? "free" : "premium",
              }
            : u
        )
      );

      Swal.fire({
        icon: "success",
        title: "Başarıyla Güncellendi!",
        text: `Kullanıcının premium durumu değiştirildi.`,
        confirmButtonColor: "#2196F3",
      });
    } catch (err: any) {
      setError(err.message || "Bir hata oluştu");
      Swal.fire({
        icon: "error",
        title: "Hata!",
        text: "Premium durumu güncellenemedi.",
        confirmButtonColor: "#d33",
      });
    }
  };

  const deleteUser = async (userId: string) => {
    if (!userId) return setError("Kullanıcı ID bulunamadı");
    Swal.fire({
      title: "Emin misiniz?",
      text: "Bu kullanıcıyı silmek istediğinizden emin misiniz?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#2196F3",
      confirmButtonText: "Evet, sil!",
      cancelButtonText: "İptal",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        const res = await fetch(`${API_BASE}/api/admin/users/${userId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${user?.token}` },
        });

        if (res.status === 401) throw new Error("Oturum geçersiz (401).");
        if (res.status === 403) throw new Error("Yetkiniz yok (403).");
        if (!res.ok) throw new Error("Kullanıcı silinemedi");

        setUsers((prev) => prev.filter((u) => getId(u) !== userId));
        Swal.fire({
          icon: "success",
          title: "Kullanıcı Silindi!",
          text: "Seçilen kullanıcı başarıyla silindi.",
          confirmButtonColor: "#2196F3",
        });
      } catch (err: any) {
        setError(err.message || "Bir hata oluştu");
        Swal.fire({
          icon: "error",
          title: "Hata!",
          text: "Kullanıcı silinemedi.",
          confirmButtonColor: "#d33",
        });
      }
    });
  };

  const handleLogout = () => {
    Swal.fire({
      title: "Çıkış Yapmak Üzeresiniz",
      text: "Çıkış yapmak istediğinizden emin misiniz?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#2196F3",
      confirmButtonText: "Evet, çıkış yap!",
      cancelButtonText: "İptal",
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        navigate("/");
      }
    });
  };

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <p className="text-lg">Bu sayfaya yalnızca yöneticiler erişebilir.</p>
      </div>
    );
  }

  const headers = ["Email", "Rol", "Abonelik", "Premium Durumu", "Eylemler"];

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-700 text-white p-6">
      <h1 className="text-4xl font-extrabold mb-6 text-center text-white">
        👑 Admin Paneli
      </h1>

      <button
        onClick={handleLogout}
        className="bg-red-600 text-white px-6 py-3 rounded-md mb-6 hover:bg-red-700 transition-all duration-300 transform hover:scale-105"
      >
        Çıkış Yap
      </button>

      {error ? (
        <p className="text-red-400 mb-4">{error}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-gray-800 rounded-lg overflow-hidden shadow-lg">
            <thead className="bg-gray-700 text-left">
              <tr>
                {headers.map((h) => (
                  <th key={h} className="p-4 text-sm font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const uid = getId(u);
                return (
                  <tr
                    key={uid || u.email}
                    className="border-t border-gray-700 hover:bg-gray-700 transition-all duration-300 transform hover:scale-105"
                  >
                    <td className="p-4">{u.email}</td>
                    <td className="p-4">{u.role}</td>
                    <td className="p-4">
                      {u.subscription ?? (u.premium ? "premium" : "free")}
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() =>
                          togglePremium(
                            uid,
                            u.subscription ?? (u.premium ? "premium" : "free")
                          )
                        }
                        className={`px-5 py-2 text-sm font-medium rounded-md ${
                          (u.subscription ??
                            (u.premium ? "premium" : "free")) === "premium"
                            ? "bg-red-600 text-white"
                            : "bg-yellow-500 text-white"
                        } hover:bg-opacity-80 transition-all duration-200 transform hover:scale-105`}
                      >
                        {(u.subscription ??
                          (u.premium ? "premium" : "free")) === "premium"
                          ? "Premiumu Kaldır"
                          : "Premium Yap🎉"}
                      </button>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => deleteUser(uid)}
                        className="text-red-500 hover:text-red-700 transition-all duration-200 transform hover:scale-105"
                      >
                        🗑️ Sil
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
