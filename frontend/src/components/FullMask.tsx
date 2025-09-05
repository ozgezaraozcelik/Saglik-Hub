import React from "react";

type Props = {
  message?: string;
  children: React.ReactNode;
};

export default function FullMask({
  message = "Yalnızca full premium kullanıcılar erişebilir",
  children,
}: Props) {
  return (
    <div className="relative">
      <div className="blur-sm pointer-events-none select-none">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="bg-black/70 text-white text-sm px-3 py-2 rounded-lg border border-white/10 pointer-events-auto">
          {message}
        </div>
      </div>
    </div>
  );
}
