import { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Clock,
  Star,
  Navigation,
  Sparkles,
  Search,
  Radio,
  Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchPlaceStock } from '../api/client';

export default function PlaceDetailModal({ place, onClose, t }) {
  const [catalogSearch, setCatalogSearch] = useState('');
  const [liveItems, setLiveItems] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    if (!place) return;
    setCatalogSearch('');
    setLiveItems(place.catalog || []);
    setLastUpdated(new Date());

    let active = true;

    const pollStock = async () => {
      try {
        const data = await fetchPlaceStock(place.id);
        if (!active || !data?.items) return;

        setLiveItems((prev) =>
          (prev.length ? prev : place.catalog || []).map((item) => {
            const fresh = data.items.find((s) => s.id === item.id);
            return fresh ? { ...item, stock: fresh.stock, status: fresh.status } : item;
          })
        );
        setLastUpdated(new Date(data.updatedAt));
      } catch {
        // Keep current state if polling momentarily fails
      }
    };

    const intervalId = setInterval(pollStock, 4000);
    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, [place]);

  if (!place) return null;

  const filteredCatalog = liveItems.filter((item) => {
    if (!catalogSearch.trim()) return true;
    const q = catalogSearch.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q)
    );
  });

  const mapsUrl = place.coordinates
    ? `https://www.google.com/maps/dir/?api=1&destination=${place.coordinates.lat},${place.coordinates.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${place.name} ${place.city} ${place.address}`
      )}`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center sm:justify-end p-0 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Drawer Panel */}
        <motion.aside
          initial={{ x: '100%', opacity: 0.5 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          className="relative z-10 w-full sm:max-w-xl h-full sm:h-[94vh] sm:rounded-3xl glass-panel-elevated overflow-hidden flex flex-col"
        >
          {/* Header Image */}
          <div className="relative h-56 shrink-0">
            <img
              src={place.image}
              alt={place.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/40 to-transparent" />

            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-slate-200 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-5 right-5">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 border border-amber-400/35 text-amber-300">
                  {place.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    place.isOpen
                      ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                      : 'bg-rose-500/20 border-rose-400/40 text-rose-300'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      place.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                    }`}
                  />
                  {place.isOpen ? t.openNow : t.closedNow}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-950/75 border border-white/10 text-white">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  {place.rating.toFixed(1)}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">{place.name}</h2>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Info + Route Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {place.city}, {place.district} — {place.address}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{place.schedule}</span>
                </p>
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-lg shadow-amber-500/20"
              >
                <Navigation className="w-4 h-4" />
                {t.buildRoute}
              </a>
            </div>

            {/* AI Comment */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-slate-900/60 to-emerald-500/10 border border-amber-400/25">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                <Sparkles className="w-4 h-4" />
                {t.aiPickLabel}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {place.aiReason || place.aiSummary}
              </p>
            </div>

            {/* Real-time Stock Catalog */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-base font-bold text-white">{t.catalogTitle}</h3>
                </div>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-semibold emerald-glow">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  <span>{t.liveBadge}</span>
                  {lastUpdated && (
                    <span className="text-[10px] text-emerald-200/75 font-normal">
                      • {lastUpdated.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  )}
                </div>
              </div>

              {/* Search inside catalog */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder={t.catalogSearchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/40"
                />
              </div>

              {/* Items List */}
              <div className="space-y-2.5">
                {filteredCatalog.map((item) => {
                  const isOut = item.stock === 0;
                  const isLow = item.stock > 0 && item.stock <= 4;

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3 hover:border-white/20 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                          <span>{item.category}</span>
                          <span>•</span>
                          <span className="text-amber-300 font-semibold">{item.price}</span>
                        </div>
                      </div>

                      <motion.div
                        key={item.stock}
                        initial={{ scale: 1.12, opacity: 0.7 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.25 }}
                        className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                          isOut
                            ? 'bg-rose-500/15 border-rose-400/30 text-rose-300'
                            : isLow
                            ? 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                            : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                        }`}
                      >
                        {isOut
                          ? t.outOfStock
                          : isLow
                          ? `${t.lowStock} — ${item.stock} ${item.unit}`
                          : `${item.stock} ${item.unit} ${t.inStock}`}
                      </motion.div>
                    </div>
                  );
                })}

                {filteredCatalog.length === 0 && (
                  <p className="text-center text-sm text-slate-400 py-6">
                    По этому запросу в каталоге ничего не найдено.
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}
