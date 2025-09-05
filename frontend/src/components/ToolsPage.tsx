import React, { useState } from "react";
import { Calculator, Scale } from "lucide-react";
import axios from "axios";

// API Response Types
interface BMIV2Response {
  bmi: number;
  category: string;
  advice?: string;
  range?: { min: number; max: number };
}

interface BMIV1Response {
  bmi: number;
  category: string;
}

interface CalorieV2Response {
  bmr: number;
  tdee: number;
  goals?: { cutting: number; maintenance: number; bulking: number };
  macros?: any;
}

interface CalorieV1Response {
  bmr: number;
  tdee: number;
}

const API_BASE = (import.meta as any)?.env?.VITE_API_BASE_URL || "https://api.saglikhub.com.tr";

const ToolsPage: React.FC = () => {
  const [activeTool, setActiveTool] = useState<string>("bmi");

  // BMI Calculator State
  const [bmiData, setBmiData] = useState({
    height: "",
    weight: "",
    age: "",
    gender: "male",
  });
  const [bmiResult, setBmiResult] = useState<{
    bmi: number;
    category: string;
    advice?: string;
    range?: { min: number; max: number };
  } | null>(null);

  // Calorie Calculator State
  const [calorieData, setCalorieData] = useState({
    height: "",
    weight: "",
    age: "",
    gender: "male",
    activity: "1.2",
  });
  const [calorieResult, setCalorieResult] = useState<{
    bmr: number;
    tdee: number;
    advice?: string;
    goals?: { cutting: number; maintenance: number; bulking: number };
  } | null>(null);

  const calculateBMI = async () => {
    // Input validation
    if (!bmiData.height || !bmiData.weight || !bmiData.age) {
      alert("Lütfen tüm alanları doldurun.");
      return;
    }

    const height = Number(bmiData.height);
    const weight = Number(bmiData.weight);
    const age = Number(bmiData.age);

    if (height <= 0 || weight <= 0 || age <= 0) {
      alert("Lütfen geçerli değerler girin.");
      return;
    }

    try {
      // Önce v2'yi deneyelim (advice + range içerir)
      const v2 = await axios.post<BMIV2Response>(`${API_BASE}/api/v2/bmi`, {
        height,
        weight,
        age,
        gender: bmiData.gender,
      });
      if (v2?.data && typeof v2.data.bmi === "number") {
        setBmiResult({
          bmi: Number(v2.data.bmi),
          category: String(v2.data.category || ""),
          advice: v2.data.advice,
          range: v2.data.range,
        });
        return;
      }
      // Fallback: v1
      const v1 = await axios.post<BMIV1Response>(`${API_BASE}/api/bmi`, {
        height,
        weight,
        age,
        gender: bmiData.gender,
      });
      const cat = String(v1.data?.category || "");
      const adviceByCat: Record<string, string> = {
        Underweight: "Kilo alımı için beslenme ve direnç egzersizleri önerilir.",
        Normal: "Mevcut rutini koruyun; düzenli hareket ve dengeli beslenme.",
        Overweight: "Kalori açığı ve düzenli egzersizle kilo kontrolü önerilir.",
        Obese: "Uzman desteğiyle beslenme ve aktivite planı oluşturun.",
      };
      setBmiResult({
        bmi: Number(v1.data?.bmi),
        category: cat,
        advice: adviceByCat[cat] || undefined,
      });
    } catch (err) {
      console.error("BMI calculation error:", err);
      alert("BMI hesaplanırken bir hata oluştu. Lütfen tekrar deneyin.");
    }
  };

  const calculateCalories = async () => {
    // Input validation
    if (!calorieData.height || !calorieData.weight || !calorieData.age) {
      alert("Lütfen tüm alanları doldurun.");
      return;
    }

    const height = Number(calorieData.height);
    const weight = Number(calorieData.weight);
    const age = Number(calorieData.age);
    const activity = Number(calorieData.activity);

    if (height <= 0 || weight <= 0 || age <= 0 || activity <= 0) {
      alert("Lütfen geçerli değerler girin.");
      return;
    }

    try {
      // v2: { bmr, tdee, goals, macros }
      const res = await axios.post<CalorieV2Response>(`${API_BASE}/api/v2/calories`, {
        height,
        weight,
        age,
        gender: calorieData.gender,
        activity,
      });
      const bmr = Number(res.data?.bmr);
      const tdee = Number(res.data?.tdee);
      const goals = res.data?.goals || undefined;
      // Basit tavsiye: aktiviteye göre düz metin (UI için yeterli)
      let advice = "";
      if (activity <= 1.2) advice = "Sedanter yaşam tarzınız var. Günlük aktivitenizi artırın.";
      else if (activity <= 1.4) advice = "Hafif aktif: haftada 3-4 gün egzersiz önerilir.";
      else if (activity <= 1.6) advice = "Orta düzeyde aktif: düzenli rutini koruyun.";
      else if (activity <= 1.8) advice = "Aktif: enerji alımınızı dengeleyin.";
      else advice = "Çok aktif: toparlanma ve yeterli kalori alımına dikkat.";
      setCalorieResult({ bmr, tdee, goals, advice });
    } catch (err) {
      // Fallback: v1 { bmr, tdee }
      try {
        const res = await axios.post<CalorieV1Response>(`${API_BASE}/api/calories/calorie`, {
          height,
          weight,
          age,
          gender: calorieData.gender,
          activity,
        });
        const bmr = Number(res.data?.bmr);
        const tdee = Number(res.data?.tdee);
        setCalorieResult({ bmr, tdee });
      } catch (fallbackErr) {
        console.error("Calorie calculation error:", fallbackErr);
        alert("Kalori hesaplanırken bir hata oluştu. Lütfen tekrar deneyin.");
      }
    }
  };

  const tools = [
    {
      id: "bmi",
      title: "BMI Hesaplayıcı",
      icon: Scale,
      description: "Vücut kitle indeksinizi hesaplayın",
      color: "from-blue-500 to-blue-600",
    },
    {
      id: "calories",
      title: "Kalori Hesaplayıcı",
      icon: Calculator,
      description: "Günlük kalori ihtiyacınızı öğrenin",
      color: "from-green-500 to-green-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-900 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Sağlık Araçları
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Sağlığınızı takip etmek için kullanabileceğiniz hesaplama araçları
          </p>
        </div>

        {/* Tool Selector */}
        <div className="flex justify-center mb-12">
          <div className="bg-gray-800 rounded-xl p-2 flex space-x-2">
            {tools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => setActiveTool(tool.id)}
                className={`flex items-center px-6 py-3 rounded-lg transition-all duration-300 ${
                  activeTool === tool.id
                    ? "bg-gradient-to-r from-blue-500 to-green-500 text-white"
                    : "text-gray-400 hover:text-white hover:bg-gray-700"
                }`}
              >
                <tool.icon className="h-5 w-5 mr-2" />
                {tool.title}
              </button>
            ))}
          </div>
        </div>

        {/* BMI Calculator */}
        {activeTool === "bmi" && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-800 rounded-xl p-8">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-4">
                  <Scale className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">
                  Vücut Kitle İndeksi (BMI) Hesaplayıcı
                </h2>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Boy (cm)
                      </label>
                      <input
                        type="number"
                        value={bmiData.height}
                        onChange={(e) =>
                          setBmiData({ ...bmiData, height: e.target.value })
                        }
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Örn: 175"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Kilo (kg)
                      </label>
                      <input
                        type="number"
                        value={bmiData.weight}
                        onChange={(e) =>
                          setBmiData({ ...bmiData, weight: e.target.value })
                        }
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Örn: 70"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Yaş
                      </label>
                      <input
                        type="number"
                        value={bmiData.age}
                        onChange={(e) =>
                          setBmiData({ ...bmiData, age: e.target.value })
                        }
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Örn: 30"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Cinsiyet
                      </label>
                      <select
                        value={bmiData.gender}
                        onChange={(e) =>
                          setBmiData({ ...bmiData, gender: e.target.value })
                        }
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="male">Erkek</option>
                        <option value="female">Kadın</option>
                      </select>
                    </div>
                    <button
                      onClick={calculateBMI}
                      className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300"
                    >
                      BMI Hesapla
                    </button>
                  </div>
                </div>

                <div>
                  {bmiResult ? (
                    <div className="bg-gray-900 rounded-xl p-6">
                      <h3 className="text-xl font-semibold text-white mb-4">
                        Sonuçlarınız
                      </h3>
                      <div className="text-center mb-4">
                        <div className="text-4xl font-bold text-blue-400 mb-2">
                          {bmiResult.bmi}
                        </div>
                        <div className="text-lg text-gray-300 mb-4">
                          Kategori:{" "}
                          <span className="font-semibold text-white">
                            {bmiResult.category}
                          </span>
                        </div>
                      </div>
                      <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4">
                        <p className="text-gray-300">{bmiResult.advice}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-900 rounded-xl p-6">
                      <h3 className="text-xl font-semibold text-white mb-4">
                        BMI Kategorileri
                      </h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-300">Zayıf</span>
                          <span className="text-blue-400">&lt; 18.5</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Normal</span>
                          <span className="text-green-400">18.5 - 24.9</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Fazla Kilolu</span>
                          <span className="text-yellow-400">25.0 - 29.9</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Obez</span>
                          <span className="text-red-400">&ge; 30.0</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Calorie Calculator */}
        {activeTool === "calories" && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-800 rounded-xl p-8">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center mr-4">
                  <Calculator className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">
                  Günlük Kalori İhtiyacı Hesaplayıcı
                </h2>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Boy (cm)
                      </label>
                      <input
                        type="number"
                        value={calorieData.height}
                        onChange={(e) =>
                          setCalorieData({
                            ...calorieData,
                            height: e.target.value,
                          })
                        }
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="Örn: 175"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Kilo (kg)
                      </label>
                      <input
                        type="number"
                        value={calorieData.weight}
                        onChange={(e) =>
                          setCalorieData({
                            ...calorieData,
                            weight: e.target.value,
                          })
                        }
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="Örn: 70"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Yaş
                      </label>
                      <input
                        type="number"
                        value={calorieData.age}
                        onChange={(e) =>
                          setCalorieData({
                            ...calorieData,
                            age: e.target.value,
                          })
                        }
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="Örn: 30"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Cinsiyet
                      </label>
                      <select
                        value={calorieData.gender}
                        onChange={(e) =>
                          setCalorieData({
                            ...calorieData,
                            gender: e.target.value,
                          })
                        }
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        <option value="male">Erkek</option>
                        <option value="female">Kadın</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Aktivite Düzeyi
                      </label>
                      <select
                        value={calorieData.activity}
                        onChange={(e) =>
                          setCalorieData({
                            ...calorieData,
                            activity: e.target.value,
                          })
                        }
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        <option value="1.2">
                          Sedanter (masa başı iş, az egzersiz)
                        </option>
                        <option value="1.375">
                          Hafif aktif (haftada 1-3 gün egzersiz)
                        </option>
                        <option value="1.55">
                          Orta aktif (haftada 3-5 gün egzersiz)
                        </option>
                        <option value="1.725">
                          Çok aktif (haftada 6-7 gün egzersiz)
                        </option>
                        <option value="1.9">
                          Ekstra aktif (günde 2 kez egzersiz)
                        </option>
                      </select>
                    </div>
                    <button
                      onClick={calculateCalories}
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300"
                    >
                      Kalori İhtiyacını Hesapla
                    </button>
                  </div>
                </div>

                <div>
                  {calorieResult ? (
                    <div className="bg-gray-900 rounded-xl p-6">
                      <h3 className="text-xl font-semibold text-white mb-4">
                        Sonuçlarınız
                      </h3>
                      <div className="text-center mb-4">
                        <div className="text-lg text-gray-300 mb-2">BMR</div>
                        <div className="text-3xl font-bold text-green-400 mb-4">
                          {calorieResult.bmr}
                        </div>
                        <div className="text-lg text-gray-300 mb-2">TDEE</div>
                        <div className="text-3xl font-bold text-green-400 mb-2">
                          {calorieResult.tdee}
                        </div>
                      </div>
                      <div className="bg-green-900/20 border border-green-700 rounded-lg p-4 mb-4">
                        {calorieResult.advice && (
                          <p className="text-gray-300">{calorieResult.advice}</p>
                        )}
                      </div>
                      {calorieResult.goals && (
                        <div className="space-y-2 text-sm text-gray-400">
                          <p>• Kilo vermek için: {calorieResult.goals.cutting} kalori/gün</p>
                          <p>• Kilo korumak için: {calorieResult.goals.maintenance} kalori/gün</p>
                          <p>• Kilo almak için: {calorieResult.goals.bulking} kalori/gün</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-gray-900 rounded-xl p-6">
                      <h3 className="text-xl font-semibold text-white mb-4">
                        Kalori Hakkında
                      </h3>
                      <div className="space-y-4 text-gray-300">
                        <p>
                          Günlük kalori ihtiyacınız yaş, cinsiyet, boy, kilo ve
                          aktivite düzeyinize göre değişir.
                        </p>
                        <p>
                          Bu hesaplayıcı Harris-Benedict formülünü kullanarak
                          bazal metabolizma hızınızı hesaplar ve aktivite
                          düzeyinizle çarparak toplam kalori ihtiyacınızı bulur.
                        </p>
                        <p>
                          Sağlıklı kilo verme için haftada 0.5-1 kg hedefleyin.
                          Bu, günlük 500-1000 kalori açığı anlamına gelir.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ToolsPage;
