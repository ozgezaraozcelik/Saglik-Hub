import React from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

interface Props {
  children: React.ReactNode;
}

const PremiumRoute: React.FC<Props> = ({ children }) => {
  const { user } = useUser();

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.subscription !== "premium") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-white bg-gray-900">
        <h2 className="text-3xl font-bold mb-4">⛔ Erişim Reddedildi</h2>
        <p className="text-lg">
          Bu sayfa sadece <strong>Premium</strong> kullanıcılar içindir.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};

export default PremiumRoute;
