import { Compass, Globe, Sparkles, Radio } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar({ lang, setLang, t, onOpenAi, totalCount }) {
  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="sticky top-0 z-40 border-b border-white/10 bg-[#090D16]/75 backdrop-blur-2xl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/30 via-amber-400/15 to-emerald-500/30 border border-amber-400/40 flex items-center justify-center shadow-lg shadow-amber-500/15">
            <Compass className="w-5 h-5 text-amber-300" />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#090D16]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-extrabold text-lg tracking-tight">
              <span className="text-white">{t.brand}</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400">
                {t.brandAccent}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">{t.tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {totalCount > 0 && (
            <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-[11px] font-semibold text-emerald-300">
              <Radio className="w-3 h-3 animate-pulse" />
              <span>{totalCount} мест онлайн</span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenAi}
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-emerald-500/20 hover:from-amber-500/30 hover:to-emerald-500/30 border border-amber-400/35 text-amber-200 text-xs font-semibold transition-all ai-glow"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{t.modeAi}</span>
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'ru' ? 'uz' : 'ru')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl glass-chip text-xs font-semibold text-slate-200"
            title="Переключить язык / Tilni almashtirish"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span className="uppercase">{lang}</span>
          </button>
        </div>
      </div>
    </motion.header>
  );
}
