import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, MessageCircle } from "lucide-react";
import { api } from "../lib/api"; // ortak axios istemcisi (VITE_API_URL'i kullanır)

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basit doğrulamalar
    if (!formData.name.trim() || formData.name.length < 2 || formData.name.length > 50) {
      alert("İsim 2-50 karakter olmalıdır.");
      return;
    }
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      alert("Geçerli bir e-posta adresi girin.");
      return;
    }
    if (!formData.message.trim() || formData.message.length < 5 || formData.message.length > 1000) {
      alert("Mesaj 5-1000 karakter olmalıdır.");
      return;
    }
    if (formData.subject.length > 120) {
      alert("Konu en fazla 120 karakter olabilir.");
      return;
    }

    try {
      const res = await api.post<{ success: boolean; message: string }>(
        "/api/contact",
        {
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim() || "Genel Bilgi",
          message: formData.message.trim(),
        },
        { headers: { "Content-Type": "application/json" } }
      );

      if (res.data.success) {
        alert("Mesajınız başarıyla gönderildi! En kısa sürede size dönüş yapacağız.");
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        alert("Mesaj gönderilirken bir hata oluştu.");
      }
    } catch (error: any) {
      console.error("İstek hatası:", error);

      if (error?.response?.status === 400) {
        const data = error.response.data;
        if (Array.isArray(data?.errors)) {
          const text = data.errors.map((x: any) => x?.message).filter(Boolean).join("\n");
          alert(`Form hatası:\n${text}`);
        } else {
          alert("Form verilerinde hata var. Lütfen kontrol edin.");
        }
      } else if (error?.response?.status === 415) {
        alert("Desteklenmeyen veri formatı. Lütfen sayfayı yenileyin.");
      } else if (error?.response?.status === 429) {
        alert("Çok fazla istek gönderdiniz. Lütfen biraz bekleyin.");
      } else {
        alert("Sunucu hatası. Lütfen tekrar deneyin.");
      }
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen bg-gray-900 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Bizimle İletişime Geçin</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Sorularınız, önerileriniz veya geri bildirimleriniz için bize ulaşın
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="bg-gray-800 rounded-xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <MessageCircle className="h-6 w-6 mr-3 text-blue-400" />
              Mesaj Gönder
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                  Ad Soyad
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Adınızı ve soyadınızı girin"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                  E-posta
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="E-posta adresinizi girin"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-300 mb-2">
                  Konu
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Konu seçin</option>
                  <option value="Genel Bilgi">Genel Bilgi</option>
                  <option value="Öneriler">Öneriler</option>
                  <option value="Teknik Destek">Teknik Destek</option>
                  <option value="Sağlık Danışmanlığı">Sağlık Danışmanlığı</option>
                  <option value="İş Birliği">İş Birliği</option>
                  <option value="Diğer">Diğer</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">
                  Mesaj
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={6}
                  required
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="Mesajınızı buraya yazın..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-500 to-green-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-green-600 transition-all duration-300 flex items-center justify-center"
              >
                <Send className="h-5 w-5 mr-2" />
                Mesajı Gönder
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            {/* Contact Cards */}
            <div className="bg-gray-800 rounded-xl p-6">
              <h2 className="text-2xl font-bold text-white mb-6">İletişim Bilgileri</h2>

              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="bg-blue-500 p-3 rounded-lg mr-4">
                    <Mail className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">E-posta</h3>
                    <p className="text-gray-300">info@saglikhub.com</p>
                    <p className="text-gray-300">destek@saglikhub.com</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="bg-green-500 p-3 rounded-lg mr-4">
                    <Phone className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Telefon</h3>
                    <p className="text-gray-300">+90 (212) 123 45 67</p>
                    <p className="text-gray-300">+90 (555) 987 65 43</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="bg-purple-500 p-3 rounded-lg mr-4">
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Adres</h3>
                    <p className="text-gray-300">
                      Sağlık Mahallesi, Wellness Sok. No:123
                      <br />
                      34000 Beyoğlu/İstanbul
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="bg-orange-500 p-3 rounded-lg mr-4">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Çalışma Saatleri</h3>
                    <p className="text-gray-300">Pazartesi - Cuma: 09:00 - 18:00</p>
                    <p className="text-gray-300">Cumartesi: 09:00 - 13:00</p>
                    <p className="text-gray-300">Pazar: Kapalı</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Acil Durum</h3>
              <p className="text-red-100 mb-4">Acil sağlık durumları için 112 Acil Servis'i arayın.</p>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">112</div>
                <div className="text-red-100">Acil Sağlık Hizmetleri</div>
              </div>
            </div>

            {/* FAQ */}
            <div className="bg-gray-800 rounded-xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Sıkça Sorulan Sorular</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">Site nasıl kullanılır?</h4>
                  <p className="text-gray-300 text-sm">
                    Sitemizdeki araçlarla BMI ve kalori hesaplama yapabilir, güncel sağlık içeriklerini
                    takip edebilirsiniz.
                  </p>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">Bilgiler güvenilir mi?</h4>
                  <p className="text-gray-300 text-sm">
                    İçerikler uzmanlarca gözden geçirilir ve güncel tıbbi kaynaklara dayanır.
                  </p>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">Kişisel danışmanlık veriyor musunuz?</h4>
                  <p className="text-gray-300 text-sm">
                    Genel bilgilendirme yapıyoruz; kişisel sorunlar için lütfen bir sağlık uzmanına başvurun.
                  </p>
                </div>
              </div>
            </div>
          </div>
          {/* /Contact Info */}
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
