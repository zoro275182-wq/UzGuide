import { useEffect, useRef, useState } from 'react';
import {
  Search,
  Sparkles,
  ArrowRight,
  MapPin,
  Star,
  X,
  Loader2,
  Compass,
  Radio,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchPlaces } from '../api/client';
import TypingText from './TypingText';

export default function HeroSearch({
  searchQuery,
  setSearchQuery,
  onSelectPlace,
  aiState,
  onAskAi,
  onClearAi,
  totalCount,
  t
}) {
  const [mode, setMode] = useState('search');
  const [aiInput, setAiInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (mode !== 'search' || !searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoadingSuggest(true);
        const data = await fetchPlaces({ search: searchQuery });
        setSuggestions((data.places || []).slice(0, 5));
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      } finally {
        setLoadingSuggest(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery, mode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'ai') {
      if (aiInput.trim()) {
        onAskAi(aiInput.trim());
      }
    } else {
      setShowSuggestions(false);
    }
  };

  const handleQuickPrompt = (prompt) => {
    setMode('ai');
    setAiInput(prompt);
    onAskAi(prompt);
  };

  return (
    <section className="relative pt-10 pb-6 sm:pt-14 sm:pb-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
      {/* Ambient Floating Aurora Orbs */}
      <div className="pointer-events-none absolute -top-10 left-1/4 w-72 h-72 rounded-full bg-emerald-500/15 blur-[100px] animate-float-slow -z-10" />
      <div className="pointer-events-none absolute top-4 right-1/4 w-72 h-72 rounded-full bg-amber-500/15 blur-[100px] animate-float-slow -z-10" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-chip text-xs font-semibold text-amber-300 mb-5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Умный гид по Узбекистану • Real-time остатки</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.12]">
          {t.heroTitle}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-400">
            {t.heroTitleAccent}
          </span>
        </h1>

        <p className="mt-4 text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
          {t.heroSubtitle}
        </p>

        {/* Live Highlights Strip */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>
              <strong className="text-white">{totalCount || 160}</strong> мест в базе
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              <strong className="text-white">8</strong> городов Узбекистана
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs text-emerald-300">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Live-наличие каждые 4 сек</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-300">
            <Zap className="w-3.5 h-3.5" />
            <span>Мгновенный ИИ-подбор</span>
          </div>
        </div>
      </motion.div>

      {/* Smart Search + AI Widget */}
      <motion.div
        ref={wrapperRef}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mt-8 relative z-30"
      >
        <div className="inline-flex p-1 rounded-2xl glass-panel mb-3 gap-1">
          <button
            type="button"
            onClick={() => setMode('search')}
            className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              mode === 'search'
                ? 'bg-white/15 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            {t.modeSearch}
          </button>
          <button
            type="button"
            onClick={() => setMode('ai')}
            className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              mode === 'ai'
                ? 'bg-gradient-to-r from-amber-500/30 to-emerald-500/30 text-amber-300 border border-amber-400/35'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {t.modeAi}
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className={`glass-panel-elevated rounded-2xl p-2 flex items-center gap-2 transition-all duration-300 ${
            mode === 'ai'
              ? 'border-amber-400/45 ai-glow'
              : 'focus-within:border-amber-400/35 focus-within:shadow-lg focus-within:shadow-amber-500/10'
          }`}
        >
          <div className="pl-3 text-slate-400">
            {mode === 'ai' ? (
              <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
            ) : (
              <Search className="w-5 h-5 text-slate-400" />
            )}
          </div>

          {mode === 'search' ? (
            <input
              type="text"
              value={searchQuery}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-slate-500 focus:outline-none py-2.5"
            />
          ) : (
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder={t.aiSearchPlaceholder}
              className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-slate-500 focus:outline-none py-2.5"
            />
          )}

          {((mode === 'search' && searchQuery) || (mode === 'ai' && aiInput)) && (
            <button
              type="button"
              onClick={() => {
                if (mode === 'search') {
                  setSearchQuery('');
                  setSuggestions([]);
                } else {
                  setAiInput('');
                }
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {mode === 'ai' && (
            <button
              type="submit"
              disabled={aiState.loading || !aiInput.trim()}
              className="shrink-0 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all disabled:opacity-50 shadow-lg shadow-amber-500/20"
            >
              {aiState.loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span className="hidden sm:inline">{t.askAiBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </form>

        {/* Live Autocomplete Dropdown */}
        <AnimatePresence>
          {mode === 'search' && showSuggestions && (suggestions.length > 0 || loadingSuggest) && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="absolute left-0 right-0 mt-2 glass-panel-elevated rounded-2xl overflow-hidden text-left z-40 divide-y divide-white/10"
            >
              {loadingSuggest && suggestions.length === 0 ? (
                <div className="p-4 text-xs text-slate-400 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  Ищем совпадения...
                </div>
              ) : (
                suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setShowSuggestions(false);
                      onSelectPlace(item);
                    }}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-white/[0.06] transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-white/10"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                        <p className="text-xs text-slate-400 flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                          {item.city}, {item.district} • {item.category}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {item.rating.toFixed(1)}
                    </span>
                  </button>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick AI Prompts */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {t.quickPrompts.slice(0, 3).map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleQuickPrompt(prompt)}
              className="glass-chip px-3.5 py-1.5 rounded-full text-xs text-slate-300 hover:text-amber-300 flex items-center gap-1.5"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>

        {/* Inline AI Response Card */}
        <AnimatePresence>
          {(aiState.reply || aiState.loading || aiState.error) && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-6 glass-panel-elevated rounded-2xl p-5 text-left border border-amber-400/35 ai-glow"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{t.aiDrawerTitle}</h3>
                    <p className="text-[11px] text-emerald-400">Мгновенный подбор по базе мест и остаткам</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClearAi}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed">
                {aiState.loading ? (
                  <span className="inline-flex items-center gap-2 text-amber-300">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Анализирую районы, график работы и остатки...
                  </span>
                ) : aiState.error ? (
                  <span className="text-rose-400">{aiState.error}</span>
                ) : (
                  <TypingText text={aiState.reply} speed={14} />
                )}
              </div>

              {!aiState.loading && aiState.recommendations?.length > 0 && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {aiState.recommendations.map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => onSelectPlace(rec)}
                      className="text-left p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-amber-400/40 transition-all flex items-start gap-3"
                    >
                      <img
                        src={rec.image}
                        alt={rec.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/10"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-white truncate">{rec.name}</p>
                          <span className="text-xs font-semibold text-amber-400 shrink-0">
                            ★ {rec.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 truncate">
                          {rec.city}, {rec.district}
                        </p>
                        <p className="text-xs text-emerald-300 mt-1 line-clamp-2">{rec.aiReason}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
