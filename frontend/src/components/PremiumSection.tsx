import React from "react";
import { useUser } from "../context/UserContext";
import RequireFull from "./RequireFull";
import PremiumContent from "./PremiumContent"; // detay içeriği buradan geliyor

const PremiumSection: React.FC = () => {
  const { user } = useUser();

  // Eski subscription kontrolünü de fallback olarak bırakıyoruz
  const isAdmin = user?.role === "admin";
  const isFull =
    isAdmin ||
    user?.premiumLevel === "full" ||
    user?.subscription === "premium";
  const isHalf = user?.premiumLevel === "half";

  // Yalnızca half veya full (veya admin) bu bölümü görsün
  if (!user || (!isHalf && !isFull)) return null;

  return (
    <div className="bg-green-800 p-6 mt-6 rounded-lg shadow-lg text-white">
      <h3 className="text-xl font-bold mb-2">🌟 Premium İçerikler</h3>

      {/* Yarı premium'a bilgi bandı */}
      {isHalf && (
        <div className="mb-3 text-xs text-yellow-200">
          Bazı içerikler yalnızca <strong>full premium</strong> kullanıcılar
          için. Detay alanlarında kilit göreceksin.
        </div>
      )}

      {/* Özet/başlık listesi: half + full aynı şekilde görür */}
      <ul className="list-disc pl-6">
        <li>📝 Diyet Planları</li>
        <li>🏋️ Egzersiz Tavsiyeleri</li>
        <li>📁 Ekstra Dökümanlar</li>
        <li>🎨 Tema & Profil Özelleştirme</li>
      </ul>

      {/* Detay/özel alan: full'da açık, half'ta maske + "Yalnızca full..." bandı */}
      <div className="mt-4">
        <RequireFull message="Yalnızca full premium kullanıcılar erişebilir">
          <PremiumContent />
        </RequireFull>
      </div>
    </div>
  );
};

export default PremiumSection;
