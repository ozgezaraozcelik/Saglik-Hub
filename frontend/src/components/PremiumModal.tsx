import React, { useState } from "react";
import { Dialog, Tab } from "@headlessui/react";
import { X, Star, Lock } from "lucide-react";
import premiumContents from "../data/premium_contents.json";
import { useUser } from "../context/UserContext";

interface PremiumModalProps {
  onClose: () => void;
}

const PremiumModal: React.FC<PremiumModalProps> = ({ onClose }) => {
  const { user } = useUser();
  const userPremiumLevel = user?.premiumLevel;
  const isFullPremium = userPremiumLevel === "full";

  const tabs = ["Diyet Planları", "Egzersizler", "Mental Sağlık"];
  const [selectedIndex, setSelectedIndex] = useState(0);

  const diets = premiumContents.diets;
  const workouts = premiumContents.workouts;
  const mental = premiumContents.mental;

  // Sadece tam premium kullanıcıların erişebileceği içeriklerin başlıkları

  const fullPremiumDiets = ["Ketojenik Diyet", "Glutensiz Diyet"];

  const fullPremiumWorkouts = [
    "Başlangıç Seviye",
    "Orta Seviye HIIT",
    "Koşu Planı",
  ];

  const fullPremiumMental = [
    "Sabah Rutinleri",
    "Stresle Başa Çıkma",
    "Gece Rutinleri",
    "Odaklanma Artırıcılar",
  ];

  return (
    <Dialog open={true} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-6xl bg-white rounded-xl p-6 overflow-y-auto max-h-[90vh] shadow-xl">
          {/* Header */}
          <div className="flex justify-between items-center border-b pb-3 mb-4">
            <div className="flex items-center gap-2 text-yellow-600 font-bold text-xl">
              <Star size={20} /> Premium İçerikler
            </div>
            <button
              onClick={onClose}
              className="text-gray-600 hover:text-red-500"
            >
              <X size={22} />
            </button>
          </div>

          {/* Tabs */}
          <Tab.Group selectedIndex={selectedIndex} onChange={setSelectedIndex}>
            <Tab.List className="flex space-x-4 border-b mb-6">
              {tabs.map((tab, idx) => (
                <Tab
                  key={idx}
                  className={({ selected }) =>
                    `px-4 py-2 font-medium text-sm rounded-t-md transition ${
                      selected
                        ? "bg-yellow-500 text-white"
                        : "text-gray-600 hover:bg-yellow-100"
                    }`
                  }
                >
                  {tab}
                </Tab>
              ))}
            </Tab.List>

            <Tab.Panels>
              {/* Diyetler */}
              <Tab.Panel>
                <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-700">
                  {diets.map((diet, i) => {
                    const isLocked =
                      fullPremiumDiets.includes(diet.title) && !isFullPremium;
                    return (
                      <div
                        key={i}
                        className={`relative p-4 rounded-lg shadow transition-all duration-300 ${
                          isLocked
                            ? "bg-gray-200 text-gray-500"
                            : "bg-yellow-100"
                        }`}
                      >
                        <h4
                          className={`font-semibold mb-2 ${
                            isLocked ? "text-gray-500" : "text-yellow-800"
                          }`}
                        >
                          {diet.title}
                        </h4>
                        <ul
                          className={`list-disc pl-4 space-y-1 ${
                            isLocked ? "blur-sm" : ""
                          }`}
                        >
                          {diet.items.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                        {isLocked && (
                          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col justify-center items-center p-4 rounded-lg text-white">
                            <Lock className="w-8 h-8 text-yellow-400 mb-2" />
                            <p className="text-sm text-center font-semibold">
                              Sadece Tam Premium kullanıcılara özeldir.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Tab.Panel>

              {/* Egzersizler */}
              <Tab.Panel>
                <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-700">
                  {workouts.map((w, i) => {
                    const isLocked =
                      fullPremiumWorkouts.includes(w.title) && !isFullPremium;
                    return (
                      <div
                        key={i}
                        className={`relative p-4 rounded-lg shadow transition-all duration-300 ${
                          isLocked ? "bg-gray-200 text-gray-500" : "bg-blue-100"
                        }`}
                      >
                        <h4
                          className={`font-semibold mb-2 ${
                            isLocked ? "text-gray-500" : "text-blue-800"
                          }`}
                        >
                          {w.title}
                        </h4>
                        <ul
                          className={`list-disc pl-4 space-y-1 ${
                            isLocked ? "blur-sm" : ""
                          }`}
                        >
                          {w.items.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                        {isLocked && (
                          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col justify-center items-center p-4 rounded-lg text-white">
                            <Lock className="w-8 h-8 text-yellow-400 mb-2" />
                            <p className="text-sm text-center font-semibold">
                              Sadece Tam Premium kullanıcılara özeldir.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Tab.Panel>

              {/* Mental Sağlık */}
              <Tab.Panel>
                <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-700">
                  {mental.map((m, i) => {
                    const isLocked =
                      fullPremiumMental.includes(m.title) && !isFullPremium;
                    return (
                      <div
                        key={i}
                        className={`relative p-4 rounded-lg shadow transition-all duration-300 ${
                          isLocked
                            ? "bg-gray-200 text-gray-500"
                            : "bg-purple-100"
                        }`}
                      >
                        <h4
                          className={`font-semibold mb-2 ${
                            isLocked ? "text-gray-500" : "text-purple-800"
                          }`}
                        >
                          {m.title}
                        </h4>
                        <ul
                          className={`list-disc pl-4 space-y-1 ${
                            isLocked ? "blur-sm" : ""
                          }`}
                        >
                          {m.items.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                        {isLocked && (
                          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col justify-center items-center p-4 rounded-lg text-white">
                            <Lock className="w-8 h-8 text-yellow-400 mb-2" />
                            <p className="text-sm text-center font-semibold">
                              Sadece Tam Premium kullanıcılara özeldir.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Tab.Panel>
            </Tab.Panels>
          </Tab.Group>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default PremiumModal;
