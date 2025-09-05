import React, { useMemo, useState } from "react";
import { useUser } from "../context/UserContext"; // konumuna göre düzelt: ../ veya ../../

type Level = "none" | "half" | "full" | undefined;

// SADECE FULL kullanıcıların görebileceği bloklar için kilit/blur wrapper'ı
const LockFullOnly: React.FC<{
  allow: boolean;
  className?: string;
  children: React.ReactNode;
}> = ({ allow, className, children }) => {
  return (
    <div className={`relative ${className || ""}`}>
      <div
        className={
          allow ? "" : "pointer-events-none select-none blur-sm brightness-75"
        }
      >
        {children}
      </div>
      {!allow && (
        <div className="absolute inset-0 flex items-center justify-center text-center p-4">
          <div className="bg-black/70 text-white border border-white/20 rounded-xl px-4 py-3 leading-snug">
            🔒 Yalnızca tam erişimli premium kullanıcılar görebilir
          </div>
        </div>
      )}
    </div>
  );
};

const PremiumContent: React.FC = () => {
  const { user } = useUser();

  // UI önizleme butonları için override: "auto" = gerçek kullanıcı, "half"/"full" = simülasyon
  const [view, setView] = useState<"auto" | "half" | "full">("auto");

  const effectiveLevel: Level = useMemo(() => {
    if (view === "auto") return (user?.premiumLevel as Level) || "none";
    return view;
  }, [view, user?.premiumLevel]);

  const isPremium = user?.subscription === "premium";
  const canFull = effectiveLevel === "full";
  const canHalf = effectiveLevel === "half";

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 space-y-8">
      {/* Başlık + Görünüm düğmeleri */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <h1 className="text-4xl font-extrabold">🌱 Premium İçerikler</h1>

        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm px-3 py-1 rounded-full bg-white/10 border border-white/20">
            kullanıcı: <b>{user?.email || "anon"}</b> • abonelik:{" "}
            <b>{user?.subscription || "free"}</b> • seviye:{" "}
            <b>{user?.premiumLevel || "none"}</b>
          </span>

          {/* Görünüm toggle (buton grubu) */}
          <div className="bg-white/10 border border-white/20 rounded-lg overflow-hidden text-sm">
            <button
              onClick={() => setView("auto")}
              className={`px-3 py-1 ${
                view === "auto" ? "bg-white text-gray-900" : "text-white/90"
              }`}
            >
              Gerçek
            </button>
            <button
              onClick={() => setView("half")}
              className={`px-3 py-1 ${
                view === "half" ? "bg-white text-gray-900" : "text-white/90"
              }`}
            >
              Half olarak gör
            </button>
            <button
              onClick={() => setView("full")}
              className={`px-3 py-1 ${
                view === "full" ? "bg-white text-gray-900" : "text-white/90"
              }`}
            >
              Full olarak gör
            </button>
          </div>
        </div>
      </div>

      {/* Premium kontrolü */}
      {!isPremium ? (
        <div className="bg-gray-800 border border-white/10 rounded-xl p-4">
          Bu sayfa premium abonelere özeldir.
        </div>
      ) : (
        <>
          {/* ----- BURASI HER PREMIUM KULLANICIYA AÇIK ÖZET BLOKLAR ----- */}
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-green-400">Vegan Özet</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { t: "Mercimek Bowl", d: "15 dk • 480 kcal" },
                { t: "Karnabahar Taco", d: "20 dk • 430 kcal" },
                { t: "Nohutlu Wrap", d: "12 dk • 420 kcal" },
              ].map((x) => (
                <div
                  key={x.t}
                  className="bg-gray-800 rounded-xl p-4 border border-white/10"
                >
                  <div className="font-semibold">{x.t}</div>
                  <div className="text-white/70 text-sm">{x.d}</div>
                </div>
              ))}
            </div>
          </section>

          {/* ----- SADECE FULL İÇİN KİLİTLİ BLOK 1 ----- */}
          <LockFullOnly
            allow={!!canFull}
            className="bg-gray-800 rounded-xl p-4 border border-white/10"
          >
            <h3 className="text-lg font-semibold mb-2">
              Detaylı Tarif Kartları (FULL)
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-gray-900/60 rounded-lg p-4 border border-white/10">
                <div className="font-medium">Köfteli Quinoa Salatası</div>
                <ul className="text-white/70 text-sm list-disc pl-5 mt-2 space-y-1">
                  <li>Makro: 28P / 55C / 14F</li>
                  <li>Adım adım hazırlama, alışveriş listesi</li>
                  <li>PDF indir, porsiyonlama, alternatifler</li>
                </ul>
              </div>
              <div className="bg-gray-900/60 rounded-lg p-4 border border-white/10">
                <div className="font-medium">Fırın Sebzeli Bulgur</div>
                <ul className="text-white/70 text-sm list-disc pl-5 mt-2 space-y-1">
                  <li>Makro: 18P / 60C / 12F</li>
                  <li>Fırın süreleri, ön ısıtma, saklama</li>
                  <li>Alışveriş listesi ve hazırlık planı</li>
                </ul>
              </div>
            </div>
          </LockFullOnly>

          {/* ----- SADECE FULL İÇİN KİLİTLİ BLOK 2 ----- */}
          <LockFullOnly
            allow={!!canFull}
            className="bg-gray-800 rounded-xl p-4 border border-white/10"
          >
            <h3 className="text-lg font-semibold mb-3">
              Makro Analiz Tablosu (FULL)
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-[500px] w-full text-sm">
                <thead className="text-white/80">
                  <tr className="text-left">
                    <th className="py-2 pr-4">Tarif</th>
                    <th className="py-2 pr-4">Protein</th>
                    <th className="py-2 pr-4">Karb.</th>
                    <th className="py-2 pr-4">Yağ</th>
                    <th className="py-2 pr-4">Kalori</th>
                  </tr>
                </thead>
                <tbody className="text-white/70">
                  <tr>
                    <td className="py-2 pr-4">Quinoa Salata</td>
                    <td className="py-2 pr-4">28 g</td>
                    <td className="py-2 pr-4">55 g</td>
                    <td className="py-2 pr-4">14 g</td>
                    <td className="py-2 pr-4">520</td>
                  </tr>
                  <tr className="border-t border-white/10">
                    <td className="py-2 pr-4">Bulgur Bowl</td>
                    <td className="py-2 pr-4">18 g</td>
                    <td className="py-2 pr-4">60 g</td>
                    <td className="py-2 pr-4">12 g</td>
                    <td className="py-2 pr-4">490</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </LockFullOnly>

          {/* EGZERSİZLER */}
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-blue-400">
              Günlük Egzersizler
            </h2>

            <div className="bg-gray-800 rounded-xl p-4 border border-white/10">
              <div className="font-semibold mb-2">Özet Plan (20 dk)</div>
              <ol className="list-decimal pl-5 text-white/70 space-y-1">
                <li>Isınma – 5 dk: eklem mobilizasyon</li>
                <li>Temel devre – 12 dk: squat, plank, lunge</li>
                <li>Soğuma – 3 dk: esneme</li>
              </ol>
            </div>

            {/* SADECE FULL: video ve set planı */}
            <LockFullOnly
              allow={!!canFull}
              className="grid md:grid-cols-2 gap-4"
            >
              <div className="bg-gray-800 rounded-xl p-4 border border-white/10">
                <div className="font-semibold mb-2">Video Setleri (FULL)</div>
                <ul className="text-white/70 text-sm list-disc pl-5 space-y-1">
                  <li>HIIT – seviye 2 (8 dk)</li>
                  <li>Core güçlendirme (6 dk)</li>
                  <li>Mobilite akışı (6 dk)</li>
                </ul>
              </div>
              <div className="bg-gray-800 rounded-xl p-4 border border-white/10">
                <div className="font-semibold mb-2">
                  Tekrar/Set Planı (FULL)
                </div>
                <ul className="text-white/70 text-sm list-disc pl-5 space-y-1">
                  <li>Squat 3×12 • Lunge 3×10/ayak</li>
                  <li>Push-up 3×8 • Plank 3×40sn</li>
                  <li>Dinlenme: set araları 60–90 sn</li>
                </ul>
              </div>
            </LockFullOnly>
          </section>

          {/* HALF bilgilendirme kartı */}
          {isPremium && canHalf && !canFull && (
            <div className="bg-yellow-500/20 border border-yellow-500/30 text-yellow-200 rounded-xl p-4">
              ⚠️ Bazı bloklar tam erişimli premium için kilitlidir.
              Yükseltildiğinde tüm tarif, tablo ve video setleri açılır.
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PremiumContent;
