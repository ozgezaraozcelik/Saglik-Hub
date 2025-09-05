import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Header from "./components/Header";
import HomePage from "./components/HomePage";
import NewsPage from "./components/NewsPage";
import FirstAidPage from "./components/FirstAidPage";
import ToolsPage from "./components/ToolsPage";
import ContactPage from "./components/ContactPage";
import ChatBot from "./components/ChatBot";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ChangePassword from "./pages/ChangePassword";

import { UserProvider, useUser } from "./context/UserContext";
import AdminRoute from "./components/AdminRoute";
import AdminPage from "./pages/AdminPage";

// 🔐 Kök route kontrolü için özel bileşen
const RootRouteHandler = ({
  currentPage,
  setCurrentPage,
}: {
  currentPage: string;
  setCurrentPage: React.Dispatch<React.SetStateAction<string>>;
}) => {
  const { user } = useUser();

  // Admin ise -> admin paneline yönlendir
  if (user?.role === "admin") {
    return <Navigate to="/admin" />;
  }

  // Normal kullanıcı ise -> normal ana sayfa
  return (
    <div className="min-h-screen bg-gray-900">
      <Header currentPage={currentPage} onPageChange={setCurrentPage} />
      <main>
        {currentPage === "home" && <HomePage onPageChange={setCurrentPage} />}
        {currentPage === "news" && <NewsPage />}
        {currentPage === "first-aid" && <FirstAidPage />}
        {currentPage === "tools" && <ToolsPage />}
        {currentPage === "contact" && <ContactPage />}
        {currentPage === "login" && <Login onPageChange={setCurrentPage} />}
        {currentPage === "register" && <Register />}
        {currentPage === "dashboard" && <Dashboard />}
        {![
          "home",
          "news",
          "first-aid",
          "tools",
          "contact",
          "login",
          "register",
          "dashboard",
        ].includes(currentPage) && <HomePage onPageChange={setCurrentPage} />}
      </main>
      <ChatBot />
    </div>
  );
};

function App() {
  const [currentPage, setCurrentPage] = useState("home");

  // Sayfa render işlemi
  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return <HomePage onPageChange={setCurrentPage} />;
      case "news":
        return <NewsPage />;
      case "first-aid":
        return <FirstAidPage />;
      case "tools":
        return <ToolsPage />;
      case "contact":
        return <ContactPage />;
      case "login":
        return <Login onPageChange={setCurrentPage} />;
      case "register":
        return <Register />;
      case "dashboard":
        return <Dashboard />;
      default:
        return <HomePage onPageChange={setCurrentPage} />;
    }
  };

  return (
    <UserProvider>
      <Router>
        <Routes>
          {/* Giriş ve Kayıt Sayfaları */}
          <Route path="/register" element={<Register />} />
          <Route
            path="/login"
            element={<Login onPageChange={setCurrentPage} />}
          />

          {/* Kullanıcı Paneli */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/change-password" element={<ChangePassword />} />

          {/* Admin Sayfası */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />

          {/* Ana Sayfa: Eğer admin değilse normal kullanıcı arayüzü */}
          <Route
            path="/"
            element={
              <RootRouteHandler
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
              />
            }
          />

          {/* Diğer sayfalar */}
          <Route
            path="*"
            element={
              <div className="min-h-screen bg-gray-900">
                <Header
                  currentPage={currentPage}
                  onPageChange={setCurrentPage}
                />
                <main>{renderPage()}</main>
                <ChatBot />
              </div>
            }
          />
        </Routes>
      </Router>
    </UserProvider>
  );
}

export default App;
