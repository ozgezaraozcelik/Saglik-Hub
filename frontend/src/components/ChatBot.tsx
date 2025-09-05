import React, { useState, useEffect } from "react";
import api, { API_BASE } from "../lib/api"; // ✅ ortak axios istemcisi

type Message = {
  role: "user" | "bot";
  text: string;
  timestamp?: Date;
};

/** ---- Backend response tipleri ---- */
type EnvCheckResponse = {
  anythingllm?: {
    base_url?: string;
    api_key?: "***SET***" | "NOT_SET";
    workspace_slug?: string | "NOT_SET";
    chat_ep?: string;
    query_ep?: string;
    configured?: boolean;
  };
  ollama?: {
    base_url?: string;
    model?: string;
  };
  suggestion?: string;
};

type LlmStatusResponse = {
  anythingllm: "ok" | "down";
  workspace: string | null;
  ollama: "ok" | "down";
  config?: {
    anythingllm_url?: string;
    ollama_url?: string;
    ollama_model?: string;
    workspace_configured?: boolean;
  };
};

type AskResponse = {
  answer: string;
  sources?: Array<any>;
  provider?: "anythingllm" | "ollama" | "mock" | "unavailable";
  model?: string;
  workspace?: string;
  note?: string;
  trained_data_used?: boolean;
  source_count?: number;
  primary_choice?: boolean;
  fallback_reason?: string;
  response_length?: number;
};

// ✅ /test-ollama cevabı için tip
type TestOllamaResponse = {
  ok: boolean;
  model?: string;
  trainedUsed?: boolean;
  response?: string;
  error?: string;
};

const ChatBot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    "checking" | "connected" | "error"
  >("checking");

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const response = await api.get(`/status`);
      console.log("Backend bağlantı başarılı:", response.data);

      try {
        const envResponse = await api.get<EnvCheckResponse>(`/env-check`);
        console.log("Environment durumu:", envResponse.data);

        const configured =
          (envResponse.data.anythingllm as any)?.configured ?? true;
        if (!configured) {
          console.warn(
            "⚠️ AnythingLLM yapılandırılmamış:",
            envResponse.data.suggestion
          );
        } else {
          const slug = envResponse.data.anythingllm?.workspace_slug;
          console.log("✅ AnythingLLM yapılandırıldı:", slug);
        }
      } catch (envError: any) {
        console.warn("Environment kontrol edilemedi:", envError?.message ?? envError);
      }

      try {
        const llmResponse = await api.get<LlmStatusResponse>(`/llm/status`, {
          timeout: 20000,
        });
        console.log("LLM servisleri durumu:", llmResponse.data);

        const aStatus = llmResponse.data.anythingllm;
        const oStatus = llmResponse.data.ollama;
        const workspaceConfigured =
          llmResponse.data.config?.workspace_configured ?? true;

        if (aStatus === "ok" && workspaceConfigured) {
          console.log("✅ RAG (AnythingLLM) hazır");
        } else if (oStatus === "ok") {
          console.log("🦙 Ollama hazır (eğitimli model varsayıldı)");
        } else {
          console.warn("⚠️ AI servisleri kullanılamıyor");
        }
      } catch (llmError: any) {
        console.warn("LLM durumu kontrol edilemedi:", llmError?.message ?? llmError);
      }

      setConnectionStatus("connected");
    } catch (error: any) {
      console.error("Bağlantı kontrolü hatası:", error);
      if (error?.code === "ECONNREFUSED") {
        console.error("Backend server çalışmıyor");
      } else if (error?.code === "ETIMEDOUT") {
        console.error("Bağlantı zaman aşımı");
      } else if (error?.response) {
        console.error("Server hatası:", error.response.status, error.response.data);
      }
      setConnectionStatus("error");
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      role: "user",
      text: input,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      console.log("API'ye istek gönderiliyor:", input);

      const response = await api.post<AskResponse>(
        `/ask`,
        { prompt: input },
        {
          headers: { "Content-Type": "application/json" },
          timeout: 240000,
        }
      );

      console.log("API cevabı:", response.data);

      let botText = response.data.answer || "Cevap alınamadı.";

      if (response.data.provider === "anythingllm") {
        const srcLen =
          response.data.source_count ||
          (Array.isArray(response.data.sources)
            ? response.data.sources.length
            : 0);
        if (srcLen > 0)
          botText += `\n\n📚 Eğitilmiş verilerden ${srcLen} kaynak kullanıldı`;
        if (response.data.primary_choice)
          botText += `\n✅ AnythingLLM (birincil seçim)`;
      } else if (response.data.provider === "ollama") {
        if (response.data.trained_data_used) {
          botText += `\n\n🦙 Ollama (eğitilmiş verilerle)`;
        }
        if (response.data.fallback_reason) {
          botText += `\n🔄 Fallback: ${response.data.fallback_reason}`;
        }
      } else if (response.data.provider === "unavailable") {
        if (response.data.note) botText += `\n\nℹ️ ${response.data.note}`;
      } else if (response.data.provider === "mock" && response.data.note) {
        botText += `\n\nℹ️ ${response.data.note}`;
      }

      const botMessage: Message = {
        role: "bot",
        text: botText,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error: any) {
      console.error("API hatası detayı:", error);

      if (error?.response?.status === 503) {
        let text = "🤖 AI servisleri şu anda kullanılamıyor gibi görünüyor.";
        try {
          const test = await api.get<TestOllamaResponse>(`/test-ollama`, {
            timeout: 15000,
          });
          const quick = test?.data;
          if (quick?.ok && quick?.response) {
            text += `\n\n🦙 Ollama test yanıtı: ${quick.response}`;
          } else {
            text += `\n\n🦙 Ollama testi başarısız/boş döndü.`;
          }
        } catch {
          text += `\n\n🦙 Ollama testine de ulaşılamadı.`;
        }
        const botMessage: Message = { role: "bot", text, timestamp: new Date() };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        let errorText = "⚠️ Hata oluştu, lütfen tekrar deneyin.";
        if (error?.code === "ECONNREFUSED") {
          errorText = "🔌 Backend server'a bağlanılamıyor. Server çalışıyor mu?";
          setConnectionStatus("error");
        } else if (error?.code === "ETIMEDOUT" || error?.code === "ECONNABORTED") {
          errorText = "⏱️ Zaman aşımı. Lütfen tekrar deneyin.";
        } else if (error?.response?.status === 500) {
          errorText =
            "🤖 AI servisi hatası: " +
            (error.response.data?.error || "Bilinmeyen hata");
        } else if (error?.response?.status === 404) {
          errorText =
            "🔍 API endpoint bulunamadı. Server ayarlarını kontrol edin.";
        } else if (error?.message) {
          errorText = "❌ Hata: " + error.message;
        }
        const errorMessage: Message = {
          role: "bot",
          text: errorText,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case "connected":
        return "🟢";
      case "error":
        return "🔴";
      default:
        return "🟡";
    }
  };

  if (!visible) {
    return (
      <button
        onClick={() => setVisible(true)}
        className="fixed bottom-4 right-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full shadow-lg z-50 transition-colors"
      >
        {getStatusIcon()} Sohbet
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-gray-800 p-4 rounded-lg shadow-lg w-96 z-50">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-white text-lg font-semibold">AI Asistanı</h2>
          <span title={`Durum: ${connectionStatus}`}>{getStatusIcon()}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={checkConnection}
            className="text-gray-400 hover:text-white text-sm"
            title="Bağlantıyı yenile"
          >
            🔄
          </button>
          <button
            onClick={() => setVisible(false)}
            className="text-gray-400 hover:text-white text-xl font-bold"
          >
            ×
          </button>
        </div>
      </div>

      <div className="bg-gray-700 p-2 h-64 overflow-y-auto rounded mb-2">
        {messages.length === 0 && (
          <div className="text-gray-400 text-sm text-center py-8">
            💭 Merhaba! Sağlık konularında size yardımcı olmaya çalışacağım.
            <br />
            <span className="text-xs text-gray-500 mt-2 block">
              AI servisleri kullanılamıyorsa genel yanıtlar vereceğim.
            </span>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`text-sm mb-2 p-2 rounded ${
              msg.role === "user"
                ? "bg-blue-600 text-white ml-8 text-right"
                : "bg-green-600 text-white mr-8 text-left"
            }`}
          >
            <div>{msg.text}</div>
            {msg.timestamp && (
              <div className="text-xs opacity-70 mt-1">
                {msg.timestamp.toLocaleTimeString("tr-TR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="text-green-400 text-left text-sm italic animate-pulse bg-gray-600 p-2 rounded mr-8">
            🤔 Düşünüyor...
          </div>
        )}
      </div>

      <div className="flex">
        <input
          type="text"
          placeholder="Sağlık konularında soru sorun..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && sendMessage()}
          disabled={loading || connectionStatus === "error"}
          className="flex-1 px-3 py-2 rounded-l bg-gray-600 text-white outline-none placeholder-gray-400 disabled:opacity-50"
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim() || connectionStatus === "error"}
          className="px-4 py-2 bg-blue-500 text-white rounded-r hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "⏳" : "📤"}
        </button>
      </div>

      {connectionStatus === "error" && (
        <div className="text-red-400 text-xs mt-1 text-center">
          ⚠️ Backend bağlantı hatası. Server çalışıyor mu kontrol edin.
          <br />
          <button
            onClick={checkConnection}
            className="text-blue-400 hover:text-blue-300 underline mt-1"
          >
            Yeniden dene
          </button>
        </div>
      )}

      {connectionStatus === "connected" && (
        <div className="text-green-400 text-xs mt-1 text-center">
          🔍 Environment durumunu kontrol etmek için:
          <br />
          <button
            onClick={() => window.open(`${API_BASE}/env-check`, "_blank")}
            className="text-blue-400 hover:text-blue-300 underline mt-1"
          >
            /env-check endpoint'ini test et
          </button>
        </div>
      )}

      {connectionStatus === "checking" && (
        <div className="text-yellow-400 text-xs mt-1 text-center">
          🔄 Bağlantı kontrol ediliyor...
        </div>
      )}
    </div>
  );
};

export default ChatBot;
