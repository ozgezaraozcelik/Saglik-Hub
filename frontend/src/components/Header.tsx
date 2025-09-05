import React, { useState } from "react";
import { Menu, X, Heart, User, KeyRound, Mail, LogOut } from "lucide-react";
import { useUser } from "../context/UserContext";
import { useNavigate } from "react-router-dom";

interface HeaderProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

const Header: React.FC<HeaderProps> = ({ currentPage, onPageChange }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useUser();
  const navigate = useNavigate();

  const navigationItems = [
    { id: "home", label: "Ana Sayfa" },
    { id: "news", label: "Haberler" },
    { id: "first-aid", label: "İlk Yardım" },
    { id: "contact", label: "İletişim" },
    { id: "tools", label: "Sağlık Araçları" },
  ];

  const handleNavClick = (pageId: string) => {
    onPageChange(pageId);
    setIsMobileMenuOpen(false);
  };

  // ---- Seviye etiketi ve renkleri (yalnızca DB'deki premiumLevel esas) ----
  const pl = (user?.premiumLevel ?? "none").toString().toLowerCase();
  // 'ADMIN' | 'full' | 'half' | 'none'
  const tierRaw =
    user?.role === "admin" ? "ADMIN" : (pl as "full" | "half" | "none");

  // Kullanıcıya görünen etiket
  const tier =
    tierRaw === "ADMIN"
      ? "ADMIN"
      : tierRaw === "full"
      ? "PREMIUM (FULL)"
      : tierRaw === "half"
      ? "PREMIUM (HALF)"
      : "FREE";

  // Rozet rengi
  const tierClass =
    tierRaw === "ADMIN"
      ? "bg-purple-600"
      : tierRaw === "full"
      ? "bg-emerald-600"
      : tierRaw === "half"
      ? "bg-yellow-600"
      : "bg-gray-700";

  return (
    <header className="bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div
            className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => handleNavClick("home")}
          >
            <div className="bg-gradient-to-r from-blue-500 to-green-500 p-2 rounded-lg">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">SağlıkHub</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex space-x-4">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300 ease-in-out ${
                    currentPage === item.id
                      ? "text-blue-400 bg-blue-500/10"
                      : "text-gray-300 hover:text-white hover:bg-gray-800"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Auth Area */}
            <div className="flex space-x-2 relative">
              {user ? (
                <div className="relative group">
                  <button className="flex items-center space-x-2 text-gray-200 hover:text-white focus:outline-none">
                    <User className="w-5 h-5" />
                    {/* ---- Desktop rozet ---- */}
                    <span
                      className={`ml-1 text-[10px] px-2 py-0.5 rounded uppercase tracking-wide text-white ${tierClass}`}
                      title={`Seviye: ${tier}`}
                    >
                      {tier}
                    </span>
                  </button>

                  <div className="absolute right-0 mt-2 w-56 bg-gray-800 rounded shadow-lg py-2 hidden group-hover:block z-50">
                    <div className="px-4 py-2 text-sm text-white border-b border-gray-700">
                      <div>{user.email}</div>
                      {/* ---- Dropdown içi rozet ---- */}
                      <div className="mt-1">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded uppercase tracking-wide text-white ${tierClass}`}
                        >
                          {tier}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate("/change-password");
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                    >
                      <KeyRound className="w-4 h-4 mr-2" /> Şifre Değiştir
                    </button>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate("/old-messages");
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                    >
                      <Mail className="w-4 h-4 mr-2" /> Eski Mesajlar
                    </button>
                    {user.role === "admin" && (
                      <button
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          navigate("/admin");
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-yellow-400 hover:bg-gray-700"
                      >
                        👑 Admin Paneli
                      </button>
                    )}
                    <button
                      onClick={logout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-gray-700"
                    >
                      <LogOut className="w-4 h-4 mr-2" /> Çıkış Yap
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => navigate("/login")}
                    className="px-3 py-1 border border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white rounded transition duration-300 ease-in-out"
                  >
                    Giriş Yap
                  </button>
                  <button
                    onClick={() => navigate("/register")}
                    className="px-3 py-1 border border-green-500 text-green-400 hover:bg-green-500 hover:text-white rounded transition duration-300 ease-in-out"
                  >
                    Kayıt Ol
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 transition-colors duration-300 ease-in-out"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-gray-800 rounded-lg mt-2">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300 ease-in-out ${
                    currentPage === item.id
                      ? "text-blue-400 bg-blue-500/10"
                      : "text-gray-300 hover:text-white hover:bg-gray-700"
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <div className="pt-2 border-t border-gray-700">
                {user ? (
                  <>
                    <span className="block px-3 py-2 text-sm text-gray-300">
                      {user.email}
                    </span>

                    {/* ---- Mobile rozet ---- */}
                    <div className="px-3 pb-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded uppercase tracking-wide text-white ${tierClass}`}
                      >
                        {tier}
                      </span>
                    </div>

                    {user.role === "admin" && (
                      <button
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          navigate("/admin");
                        }}
                        className="block w-full text-left px-3 py-2 rounded-md text-sm text-yellow-400 hover:bg-yellow-600 hover:text-white"
                      >
                        👑 Admin Paneli
                      </button>
                    )}
                    <button
                      onClick={logout}
                      className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-red-400 hover:text-white hover:bg-red-500/10 transition duration-300 ease-in-out"
                    >
                      Çıkış Yap
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate("/login");
                      }}
                      className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-blue-400 hover:text-white hover:bg-blue-500/10 transition duration-300 ease-in-out"
                    >
                      Giriş Yap
                    </button>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate("/register");
                      }}
                      className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-green-400 hover:text-white hover:bg-green-500/10 transition duration-300 ease-in-out"
                    >
                      Kayıt Ol
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
