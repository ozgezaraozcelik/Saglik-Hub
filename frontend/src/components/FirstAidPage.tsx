import React, { useState } from 'react';
import { Shield, Heart, Droplets, Zap, Phone, AlertTriangle, Users, Car } from 'lucide-react';

const FirstAidPage: React.FC = () => {
  const [selectedEmergency, setSelectedEmergency] = useState<string | null>(null);

  const emergencies = [
    {
      id: 'heart-attack',
      title: 'Kalp Krizi',
      icon: Heart,
      color: 'from-red-500 to-red-600',
      symptoms: [
        'Göğüs ağrısı veya basıncı',
        'Sol kola yayılan ağrı',
        'Nefes darlığı',
        'Bulantı, kusma',
        'Soğuk terleme'
      ],
      steps: [
        '112 Acil Servisi\'ni hemen arayın',
        'Kişiyi rahat bir pozisyonda oturtun',
        'Sıkı giysilerini gevşetin',
        'Aspirin verin (alerjisi yoksa)',
        'Kişi bilinçsizse CPR uygulamaya hazır olun',
        'Ambulans gelene kadar kişinin yanında kalın'
      ]
    },
    {
      id: 'choking',
      title: 'Boğulma',
      icon: AlertTriangle,
      color: 'from-orange-500 to-orange-600',
      symptoms: [
        'Konuşamama',
        'Nefes alamama',
        'Boğaza el götürme',
        'Yüzde morarmalar',
        'Panik belirtileri'
      ],
      steps: [
        'Kişiden öksürmesini isteyin',
        'Öksüremiyorsa arkasına geçin',
        'Sırt üstü 5 kez sert vurun',
        'Bu işe yaramazsa Heimlich manevrası yapın',
        'Karın bölgesine yukarı doğru basınç uygulayın',
        'Nesne çıkana kadar tekrarlayın, 112\'yi arayın'
      ]
    },
    {
      id: 'bleeding',
      title: 'Kanama',
      icon: Droplets,
      color: 'from-red-600 to-red-700',
      symptoms: [
        'Açık yara',
        'Kan kaybı',
        'Solgunluk',
        'Zayıflık',
        'Baş dönmesi'
      ],
      steps: [
        'Ellerinizi yıkayın veya eldiven takın',
        'Yarayı direkt basınçla kapatın',
        'Temiz bez veya gazlı bez kullanın',
        'Yaranan uzvunu yükseltin',
        'Kan kaybı çoksa 112\'yi arayın',
        'Kan durmayana kadar baskı uygulayın'
      ]
    },
    {
      id: 'burn',
      title: 'Yanık',
      icon: Zap,
      color: 'from-yellow-500 to-yellow-600',
      symptoms: [
        'Cilt kızarıklığı',
        'Ağrı',
        'Kabarcık oluşumu',
        'Şişlik',
        'Beyaz veya siyah alan (3. derece)'
      ],
      steps: [
        'Yanık bölgesini soğuk suya tutun (10-20 dakika)',
        'Buz kullanmayın',
        'Kabarcıkları patlatmayın',
        'Temiz bezle örtün',
        'Ağrı kesici verin',
        'Ciddi yanıklarda 112\'yi arayın'
      ]
    },
    {
      id: 'unconscious',
      title: 'Bayılma',
      icon: Users,
      color: 'from-purple-500 to-purple-600',
      symptoms: [
        'Bilinç kaybı',
        'Tepki vermeme',
        'Zayıf nabız',
        'Soluk renk',
        'Nefes alış verişinde değişiklik'
      ],
      steps: [
        'Kişinin bilinç durumunu kontrol edin',
        'Nefes alıp almadığını kontrol edin',
        'Yan yatış pozisyonuna getirin',
        '112 Acil Servisi\'ni arayın',
        'Hava yollarını açık tutun',
        'Ambulans gelene kadar gözetim altında tutun'
      ]
    },
    {
      id: 'fracture',
      title: 'Kırık/Çıkık',
      icon: Car,
      color: 'from-blue-500 to-blue-600',
      symptoms: [
        'Şiddetli ağrı',
        'Şişlik',
        'Deformite',
        'Hareket kısıtlılığı',
        'Kemik sesini duyma'
      ],
      steps: [
        'Kırık bölgeyi hareket ettirmeyin',
        'Atel yaparak sabitlenin',
        'Buz uygulayın (dolaylı olarak)',
        'Ağrı kesici verin',
        '112\'yi arayın',
        'Kişiyi rahat pozisyonda tutun'
      ]
    }
  ];

  const EmergencyModal = ({ emergency }: { emergency: any }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center">
              <div className={`w-12 h-12 bg-gradient-to-r ${emergency.color} rounded-lg flex items-center justify-center mr-4`}>
                <emergency.icon className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white">{emergency.title}</h2>
            </div>
            <button
              onClick={() => setSelectedEmergency(null)}
              className="text-gray-400 hover:text-white text-2xl"
            >
              ×
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2 text-yellow-400" />
                Belirtiler
              </h3>
              <ul className="space-y-2">
                {emergency.symptoms.map((symptom: string, index: number) => (
                  <li key={index} className="text-gray-300 flex items-center">
                    <div className="w-2 h-2 bg-red-400 rounded-full mr-3"></div>
                    {symptom}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                <Shield className="h-5 w-5 mr-2 text-green-400" />
                Yapılması Gerekenler
              </h3>
              <ol className="space-y-3">
                {emergency.steps.map((step: string, index: number) => (
                  <li key={index} className="text-gray-300 flex items-start">
                    <span className="bg-blue-500 text-white text-sm rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-8 p-4 bg-red-900/20 border border-red-700 rounded-lg">
            <div className="flex items-center mb-2">
              <Phone className="h-5 w-5 text-red-400 mr-2" />
              <span className="text-red-400 font-semibold">Acil Durum Numaraları</span>
            </div>
            <div className="text-gray-300">
              <p>• 112 - Ambulans / Acil Tıbbi Yardım</p>
              <p>• 110 - İtfaiye</p>
              <p>• 155 - Polis</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Acil Müdahale ve İlk Yardım Rehberi
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Acil durumlarda hayat kurtarabilecek önemli bilgiler ve adım adım rehberler
          </p>
        </div>

        {/* Emergency Contact Banner */}
        <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-xl p-6 mb-12 text-center">
          <Phone className="h-8 w-8 text-white mx-auto mb-2" />
          <h2 className="text-2xl font-bold text-white mb-2">Acil Durum: 112</h2>
          <p className="text-red-100">Hayati tehlike durumunda derhal 112'yi arayın</p>
        </div>

        {/* Emergency Scenarios Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {emergencies.map((emergency) => (
            <div
              key={emergency.id}
              onClick={() => setSelectedEmergency(emergency.id)}
              className="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition-all duration-300 cursor-pointer transform hover:scale-105"
            >
              <div className={`w-12 h-12 bg-gradient-to-r ${emergency.color} rounded-lg flex items-center justify-center mb-4`}>
                <emergency.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">{emergency.title}</h3>
              <p className="text-gray-400">Acil müdahale rehberini görüntüle</p>
            </div>
          ))}
        </div>

        {/* General First Aid Tips */}
        <div className="bg-gray-800 rounded-xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Genel İlk Yardım Kuralları
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Temel İlkeler</h3>
              <ul className="space-y-2 text-gray-300">
                <li>• Panik yapmayın, sakin kalın</li>
                <li>• Güvenliğinizi önce sağlayın</li>
                <li>• Durumu hızlıca değerlendirin</li>
                <li>• Gerektiğinde 112'yi arayın</li>
                <li>• Kişiye zarar verebilecek hareketlerden kaçının</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Yapmamanız Gerekenler</h3>
              <ul className="space-y-2 text-gray-300">
                <li>• Yaralıyı gereksiz hareket ettirmeyin</li>
                <li>• İlaç vermeyin (aspirin hariç)</li>
                <li>• Yemeye veya içmeye zorlamayın</li>
                <li>• Yanık bölgesine buz koymayın</li>
                <li>• Açık yaralara pamuk koymayın</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Modal */}
      {selectedEmergency && (
        <EmergencyModal emergency={emergencies.find(e => e.id === selectedEmergency)} />
      )}
    </div>
  );
};

export default FirstAidPage;