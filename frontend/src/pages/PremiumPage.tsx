import React from "react";

const PremiumPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-4xl font-bold mb-4">🌟 Premium İçerikler</h1>
      <p className="text-lg mb-6 text-center max-w-xl">
        Burada sadece premium kullanıcıların erişebileceği diyet planları,
        egzersiz videoları, PDF dokümanlar ve kişiselleştirilmiş testler yer
        alacak.
      </p>
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <ul className="list-disc space-y-2">
          <li>🥗 Kişiye özel diyet planları</li>
          <li>💪 Video egzersiz rehberleri</li>
          <li>📄 Premium PDF dökümanlar</li>
          <li>🧠 Sağlık ve yaşam testleri</li>
        </ul>
      </div>
    </div>
  );
};

export default PremiumPage;
