import React from "react";
import FullMask from "./FullMask";
import { useUser } from "../context/UserContext";

type Props = { message?: string; children: React.ReactNode };

export default function RequireFull({
  message = "Yalnızca full premium kullanıcılar erişebilir",
  children,
}: Props) {
  // 1) Öncelik: Context
  const { user: ctxUser } = useUser();

  // 2) Yedek: localStorage
  const raw =
    typeof window !== "undefined" ? localStorage.getItem("user") : null;
  const lsUser = raw ? JSON.parse(raw) : null;

  const user = ctxUser ?? lsUser;

  // admin veya full (ya da eski `subscription: "premium"`) ise tam erişim
  const isFull =
    user?.role === "admin" ||
    user?.premiumLevel === "full" ||
    user?.subscription === "premium";

  if (!isFull) {
    return <FullMask message={message}>{children}</FullMask>;
  }

  return <>{children}</>;
}
