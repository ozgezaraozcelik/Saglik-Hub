import React, { useState } from "react";
import { Shield, Calculator, BookOpen, Newspaper, Star } from "lucide-react";
import NewsSection from "./NewsSection";
import PremiumModal from "./PremiumModal"; // ✅ Modal dosyası
import { useUser } from "../context/UserContext";

interface HomePageProps {
  onPageChange: (page: string) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onPageChange }) => {
  const { user } = useUser();
  const [showPremiumModal, setShowPremiumModal] = useState(false); // ✅ modal state

  const features = [
    {
      icon: Newspaper,
      title: "Güncel Sağlık Haberleri",
      description: "En son sağlık haberlerini takip edin",
      action: () => onPageChange("news"),
      color: "from-blue-500 to-blue-600",
    },
    {
      icon: Shield,
      title: "İlk Yardım Rehberi",
      description: "Acil durumlarda hayat kurtaran bilgiler",
      action: () => onPageChange("first-aid"),
      color: "from-red-500 to-red-600",
    },
    {
      icon: Calculator,
      title: "Sağlık Araçları",
      description: "BMI, kalori hesaplama ve daha fazlası",
      action: () => onPageChange("tools"),
      color: "from-green-500 to-green-600",
    },
    {
      icon: BookOpen,
      title: "Sağlıklı Yaşam",
      description: "Beslenme, egzersiz ve yaşam tüyoları",
      action: () => onPageChange("home"),
      color: "from-purple-500 to-purple-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-900">
      {/* ✅ Premium kullanıcı rozet ve modal açıcı */}
      {user?.subscription === "premium" && (
        <div className="flex justify-end p-4">
          <button
            onClick={() => setShowPremiumModal(true)}
            className="flex items-center gap-2 bg-yellow-600 text-white px-4 py-2 rounded-full shadow-lg hover:scale-105 transition transform"
          >
            <Star size={18} className="text-white" />
            <span className="text-sm font-medium">Premium İçerikler</span>
          </button>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-900 via-blue-900 to-green-900 py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Sağlığınız{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">
              Bizim Önceliğimiz
            </span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Modern sağlık araçları, güncel haberler ve kapsamlı rehberlerle
            sağlıklı yaşamınızı destekliyoruz.
          </p>
          <button
            onClick={() => onPageChange("tools")}
            className="bg-gradient-to-r from-blue-500 to-green-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-green-600 transition-all duration-300 transform hover:scale-105"
          >
            Sağlık Araçlarını Keşfet
          </button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Hizmetlerimiz
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                onClick={feature.action}
                className="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-xl"
              >
                <div
                  className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-lg flex items-center justify-center mb-4`}
                >
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sağlıklı Yaşam İpuçları */}
      <section className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Sağlıklı Yaşam İpuçları
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-900 rounded-xl p-6 border border-white/10 hover:shadow-lg transition">
              <h3 className="text-xl font-semibold text-green-400 mb-3">Beslenme</h3>
              <ul className="text-gray-300 space-y-2 list-disc pl-4 text-sm">
                <li>Her öğünde tabak kuralı: 1/2 sebze, 1/4 protein, 1/4 kompleks karbonhidrat.</li>
                <li>Günlük 1.6–2.2 g/kg protein aralığını hedefleyin (aktiviteye göre).</li>
                <li>Şekerli içecekleri sınırlayın; su ve maden suyu tercih edin.</li>
                <li>Her gün 25–35 g lif alın (sebze, meyve, bakliyat, tam tahıl).</li>
              </ul>
            </div>

            <div className="bg-gray-900 rounded-xl p-6 border border-white/10 hover:shadow-lg transition">
              <h3 className="text-xl font-semibold text-blue-400 mb-3">Egzersiz</h3>
              <ul className="text-gray-300 space-y-2 list-disc pl-4 text-sm">
                <li>Haftada 3–4 gün kuvvet, 2–3 gün düşük-orta yoğunlukta kardiyo planlayın.</li>
                <li>Gün boyu 7–8k adım hedefleyin; asansör yerine merdiven tercih edin.</li>
                <li>Her set arası 60–90 sn dinlenin; sakatlığın ilk kurali: ağrıyı zorlamayın.</li>
                <li>Esneme ve mobiliteyi antrenman sonuna ekleyin (5–10 dk).</li>
              </ul>
            </div>

            <div className="bg-gray-900 rounded-xl p-6 border border-white/10 hover:shadow-lg transition">
              <h3 className="text-xl font-semibold text-purple-400 mb-3">Yaşam Tarzı</h3>
              <ul className="text-gray-300 space-y-2 list-disc pl-4 text-sm">
                <li>Uyku hijyeni: 7–9 saat, sabit yat/kal kalk saatleri, ekranı yatmadan 1 saat önce bırakın.</li>
                <li>Stres yönetimi: nefes, kısa yürüyüşler, 5 dakikalık molalar.</li>
                <li>Rutin check-up ve kan değerlerini yılda 1 kez kontrol ettirin.</li>
                <li>Alkol ve sigarayı sınırlandırın; sosyal desteği güçlü tutun.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* News Section */}
      <NewsSection />

      {/* ✅ Premium Modal (Açılır pencere) */}
      {showPremiumModal && (
        <PremiumModal onClose={() => setShowPremiumModal(false)} />
      )}
    </div>
  );
};

export default HomePage;
