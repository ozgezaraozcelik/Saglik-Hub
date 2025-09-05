// src/context/UserContext.tsx  (senin dosya adın farklıysa aynı içeriği oraya koy)
import React, { createContext, useState, useContext, useEffect } from "react";

export type PremiumLevel = "none" | "half" | "full";

export interface User {
  email: string;
  token: string;
  role: string;
  subscription: "free" | "premium";

  // ✅ policy/premium alanları (opsiyonel bırakıyoruz, geriye dönük uyum)
  premiumLevel?: PremiumLevel; // "none" | "half" | "full"
  accessToVegan?: boolean; // vegan içeriğe erişim
  accessToExercise?: boolean; // egzersiz içeriğe erişim
  emailVerified?: boolean;
  isBlocked?: boolean;
  _id?: string;
}

interface UserContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    // ✅ localStorage'da token varsa JWT payload'dan alanları çek
    if (token) {
      try {
        // JWT payload decode
        const payloadPart = token.split(".")[1];
        const decoded = JSON.parse(atob(payloadPart));

        const userEmail: string = decoded.email || "";
        const role: string = decoded.role || "user";
        const subscription: "free" | "premium" = decoded.subscription || "free";

        // Opsiyoneller – yoksa güvenli varsayılanlar
        const premiumLevel: PremiumLevel = decoded.premiumLevel ?? "none";
        const accessToVegan: boolean = !!decoded.accessToVegan;
        const accessToExercise: boolean = !!decoded.accessToExercise;
        const emailVerified: boolean = !!decoded.emailVerified;
        const isBlocked: boolean = !!decoded.isBlocked;
        const _id: string | undefined = decoded._id || decoded.id;

        setUser({
          email: userEmail,
          token,
          role,
          subscription,
          premiumLevel,
          accessToVegan,
          accessToExercise,
          emailVerified,
          isBlocked,
          _id,
        });
      } catch (err) {
        console.error("Geçersiz token", err);
        setUser(null);
      }
    } else if (storedUser) {
      // Eski kayıt yapısıyla da uyumlu kalır
      try {
        const parsed: User = JSON.parse(storedUser);
        setUser(parsed);
      } catch {
        setUser(null);
      }
    }
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", userData.token); // ✅ token saklanır
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within a UserProvider");
  return context;
};
