import React, { useState, useEffect } from 'react';
import { ExternalLink, Clock, TrendingUp } from 'lucide-react';

interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: string;
  content?: string;
}

const NewsSection: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  // Simulated news data - In a real app, you'd fetch from a news API
  const sampleNews: NewsArticle[] = [
    {
      id: '1',
      title: 'Yeni COVID-19 Varyantı Hakkında Bilinmesi Gerekenler',
      description: 'Bilim insanları yeni COVID-19 varyantının özelliklerini araştırıyor ve halka öneriler sunuyor.',
      url: 'https://example.com/covid-variant',
      publishedAt: '2024-01-15T10:30:00Z',
      source: 'Sağlık Bakanlığı',
      content: 'Sağlık Bakanlığı uzmanları, yeni tespit edilen COVID-19 varyantının bulaşıcılık oranının daha yüksek olduğunu ancak şiddetinin azaldığını belirtiyor. Vatandaşların maske kullanımına devam etmesi, el hijyenine dikkat etmesi ve aşı programlarını tamamlaması öneriliyor. Uzmanlar, bu varyantın özellikle yaşlı ve kronik hastalığı olan kişiler için risk oluşturabileceğini, bu nedenle bu grupların ekstra önlem alması gerektiğini vurguluyor.'
    },
    {
      id: '2',
      title: 'Kalp Sağlığını Korumanın 10 Altın Kuralı',
      description: 'Kardiyoloji uzmanları kalp hastalıklarından korunmak için önemli önerilerde bulunuyor.',
      url: 'https://example.com/heart-health',
      publishedAt: '2024-01-14T15:45:00Z',
      source: 'Kardiyoloji Derneği',
      content: 'Kardiyoloji uzmanları kalp sağlığını korumak için şu önerilerde bulunuyor: 1) Düzenli egzersiz yapın, 2) Sağlıklı beslenin, 3) Sigarayı bırakın, 4) Stres yönetimi, 5) Düzenli sağlık kontrolleri, 6) Kilo kontrolü, 7) Yeterli uyku, 8) Alkol tüketimini sınırlayın, 9) Tuz tüketimini azaltın, 10) Aile öyküsünü takip edin. Bu kuralları uygulayan kişilerde kalp hastalığı riski %80 oranında azalıyor.'
    },
    {
      id: '3',
      title: 'Kış Aylarında Bağışıklık Sistemini Güçlendirme Yolları',
      description: 'Soğuk havalarda hastalıklardan korunmak için bağışıklık sistemini destekleyecek öneriler.',
      url: 'https://example.com/immunity-winter',
      publishedAt: '2024-01-13T09:15:00Z',
      source: 'İmmünoloji Uzmanları',
      content: 'Kış aylarında bağışıklık sistemini güçlendirmek için: C vitamini açısından zengin meyve ve sebzeler tüketin (portakal, kivi, brokoli), D vitamini desteği alın, probiyotik gıdalar tüketin, bol su için, düzenli uyuyun (7-9 saat), stres seviyenizi düşük tutun, el hijyenine dikkat edin, kapalı ortamlarda maske kullanın. Ayrıca çinko, selenyum gibi mineraller de bağışıklık için önemlidir.'
    },
    {
      id: '4',
      title: 'Dijital Detoks: Ekran Süresi ve Mental Sağlık',
      description: 'Uzmanlar dijital cihazların aşırı kullanımının mental sağlık üzerindeki etkilerini açıklıyor.',
      url: 'https://example.com/digital-detox',
      publishedAt: '2024-01-12T14:20:00Z',
      source: 'Psikiyatri Derneği',
      content: 'Aşırı ekran süresi mental sağlığı olumsuz etkiliyor. Uzmanlar şu önerilerde bulunuyor: Günlük ekran süresini takip edin, yemek sırasında telefon kullanmayın, uyumadan 1 saat önce cihazları kapatın, her saat başı 5 dakika mola verin, açık havada vakit geçirin, sosyal medya kullanımını sınırlayın. Dijital detoks yaparak anksiyete ve depresyon belirtilerinde %40 azalma görülüyor.'
    },
    {
      id: '5',
      title: 'Sağlıklı Yaşlanma İçin Beslenme Rehberi',
      description: 'Yaşlılıkta sağlığı korumak için doğru beslenme stratejileri ve öneriler.',
      url: 'https://example.com/healthy-aging',
      publishedAt: '2024-01-11T11:00:00Z',
      source: 'Geriatri Uzmanları',
      content: 'Sağlıklı yaşlanma için beslenme önerileri: Protein alımını artırın (günde 1.2-1.6 g/kg), kalsiyum ve D vitamini desteği alın, antioksidan açısından zengin gıdalar tüketin, omega-3 yağ asitleri alın, lif oranı yüksek gıdalar tercih edin, sıvı alımına dikkat edin, porsiyonları küçültün ama öğün sayısını artırın. Bu beslenme modeliyle yaşam kalitesi ve beklenen yaşam süresi artıyor.'
    },
    {
      id: '6',
      title: 'Spor Yaralanmalarından Korunma ve İlk Yardım',
      description: 'Sporculara yönelik yaralanma önleme stratejileri ve acil durumda yapılması gerekenler.',
      url: 'https://example.com/sports-injuries',
      publishedAt: '2024-01-10T16:30:00Z',
      source: 'Spor Hekimliği Derneği',
      content: 'Spor yaralanmalarından korunmak için: Egzersize ısınma ile başlayın, doğru teknik kullanın, uygun ekipman seçin, aşırı zorlanmayın, dinlenme günlerini atlama, vücut sinyallarini dinleyin. Yaralanma durumunda RICE protokolünü uygulayın: Rest (dinlenme), Ice (buz), Compression (basınç), Elevation (yükseltme). Şiddetli ağrı, şişlik veya hareket kısıtlılığında derhal doktora başvurun.'
    }
  ];

  useEffect(() => {
    // Simulate API call
    const fetchNews = async () => {
      setLoading(true);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      setArticles(sampleNews);
      setLoading(false);
    };

    fetchNews();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const openArticle = (article: NewsArticle) => {
    setSelectedArticle(article);
  };

  const closeArticle = () => {
    setSelectedArticle(null);
  };

  if (loading) {
    return (
      <section className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white text-center mb-12 flex items-center justify-center">
            <TrendingUp className="mr-3 h-8 w-8 text-blue-400" />
            Güncel Sağlık Haberleri
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="bg-gray-900 rounded-xl p-6 animate-pulse">
                <div className="h-4 bg-gray-700 rounded w-3/4 mb-4"></div>
                <div className="h-3 bg-gray-700 rounded w-full mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-2/3 mb-4"></div>
                <div className="h-3 bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white text-center mb-12 flex items-center justify-center">
            <TrendingUp className="mr-3 h-8 w-8 text-blue-400" />
            Güncel Sağlık Haberleri
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <div
                key={article.id}
                className="bg-gray-900 rounded-xl p-6 hover:bg-gray-850 transition-all duration-300 cursor-pointer transform hover:scale-105"
                onClick={() => openArticle(article)}
              >
                <h3 className="text-lg font-semibold text-white mb-3 line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-gray-400 mb-4 line-clamp-3">
                  {article.description}
                </p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {formatDate(article.publishedAt)}
                  </div>
                  <span className="text-blue-400">{article.source}</span>
                </div>
                <button className="mt-4 flex items-center text-blue-400 hover:text-blue-300 transition-colors">
                  Devamını Oku
                  <ExternalLink className="h-4 w-4 ml-1" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Article Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-white pr-4">
                  {selectedArticle.title}
                </h2>
                <button
                  onClick={closeArticle}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="flex items-center text-sm text-gray-500 mb-6">
                <Clock className="h-4 w-4 mr-1" />
                {formatDate(selectedArticle.publishedAt)}
                <span className="ml-4 text-blue-400">{selectedArticle.source}</span>
              </div>
              <div className="text-gray-300 leading-relaxed">
                <p className="mb-4">{selectedArticle.description}</p>
                {selectedArticle.content && (
                  <p className="mb-6">{selectedArticle.content}</p>
                )}
                <a
                  href={selectedArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Orijinal Haberi Oku
                  <ExternalLink className="h-4 w-4 ml-1" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default NewsSection;