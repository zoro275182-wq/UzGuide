import { useState } from 'react';
import { Sparkles, X, Send, Loader2, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { askAiRecommend } from '../api/client';
import TypingText from './TypingText';

export default function FloatingAiWidget({ isOpen, setIsOpen, onSelectPlace, t }) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Привет! Я ИИ-гид по Узбекистану. Спросите меня, где купить свежую выпечку в Сергели, найти вкусный плов или круглосуточную аптеку.'
    }
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (queryText) => {
    const text = (queryText ?? input).trim();
    if (!text || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await askAiRecommend(text);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          recommendations: data.recommendations || []
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: err.message || 'Не удалось получить ответ от сервера.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="mb-3 w-[calc(100vw-2.5rem)] sm:w-96 h-[500px] max-h-[75vh] glass-panel-elevated rounded-3xl flex flex-col overflow-hidden border border-amber-400/30 ai-glow"
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500/30 to-emerald-500/30 border border-amber-400/40 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{t.aiDrawerTitle}</h4>
                  <p className="text-[11px] text-emerald-400">{t.aiDrawerSubtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-amber-500 text-slate-950 font-medium rounded-br-sm'
                        : 'bg-white/[0.06] border border-white/10 text-slate-200 rounded-bl-sm'
                    }`}
                  >
                    {msg.role === 'assistant' && idx === messages.length - 1 && idx > 0 ? (
                      <TypingText text={msg.text} speed={14} />
                    ) : (
                      msg.text
                    )}
                  </div>

                  {msg.recommendations?.length > 0 && (
                    <div className="mt-2 w-full space-y-1.5">
                      {msg.recommendations.slice(0, 3).map((rec) => (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => {
                            onSelectPlace(rec);
                            setIsOpen(false);
                          }}
                          className="w-full text-left p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 hover:border-amber-400/40 transition-all flex items-center gap-2.5"
                        >
                          <img
                            src={rec.image}
                            alt={rec.name}
                            className="w-10 h-10 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-white truncate">{rec.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {rec.city}, {rec.district} • ★ {rec.rating}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-amber-300">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Подбираю лучшие места...
                </div>
              )}
            </div>

            {/* Quick chips */}
            <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
              {t.quickPrompts.slice(0, 2).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 truncate max-w-[210px]"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 border-t border-white/10 bg-slate-950/60 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Напишите запрос..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/50"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96 }}
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="ml-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-emerald-500 text-slate-950 shadow-2xl ai-glow flex items-center justify-center relative"
        aria-label="Открыть ИИ-ассистента"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#090D16] animate-ping" />
        )}
      </motion.button>
    </div>
  );
}
