import { MapPin, Clock, Star, Sparkles, PackageCheck, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PlaceCard({ place, index, onSelect, t }) {
  const inStockItems = (place.catalog || []).filter((item) => item.stock > 0);
  const previewItems = inStockItems.slice(0, 2);

  const mapsUrl = place.coordinates
    ? `https://www.google.com/maps/dir/?api=1&destination=${place.coordinates.lat},${place.coordinates.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${place.name} ${place.city} ${place.address}`
      )}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.015, 0.12) }}
      onClick={() => onSelect(place)}
      className="group cursor-pointer place-card-surface card-shine rounded-2xl overflow-hidden flex flex-col hover:-translate-y-1.5 hover:border-amber-400/45 hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-200 will-change-transform"
    >
      {/* Image Header */}
      <div className="relative h-48 overflow-hidden bg-slate-900">
        <img
          src={place.image}
          alt={place.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/35 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-950/75 backdrop-blur-md border border-white/10 text-amber-300">
            {place.category}
          </span>

          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold backdrop-blur-md border ${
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

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title={t.buildRoute}
              className="w-7 h-7 rounded-lg bg-slate-950/75 hover:bg-amber-500 hover:text-slate-950 backdrop-blur-md border border-white/15 text-slate-200 flex items-center justify-center transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Bottom rating & city */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md border border-white/10 text-xs font-semibold text-white">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>{place.rating.toFixed(1)}</span>
            <span className="text-slate-400 font-normal">({place.reviewsCount})</span>
          </div>

          <span className="text-xs font-medium text-slate-200 bg-slate-950/75 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10">
            {place.city} • {place.district}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-1">
            {place.name}
          </h3>

          <div className="mt-2 space-y-1.5 text-xs text-slate-400">
            <p className="flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-400/80 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{place.address}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400/80 shrink-0" />
              <span>{place.schedule}</span>
            </p>
          </div>

          {place.aiSummary && (
            <div className="mt-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/5 text-xs text-slate-300 leading-relaxed line-clamp-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 inline mr-1.5 -mt-0.5" />
              {place.aiSummary}
            </div>
          )}

          {/* Mini Live Stock Preview */}
          {previewItems.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {previewItems.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-400/20 text-[11px] text-emerald-200 max-w-full"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  <span className="truncate max-w-[140px]">{item.name}</span>
                  <span className="text-emerald-400 font-semibold shrink-0">
                    ({item.stock})
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
            <PackageCheck className="w-4 h-4" />
            {inStockItems.length} поз. в наличии
          </span>
          <span className="text-amber-400 font-semibold group-hover:translate-x-1 transition-transform">
            Открыть каталог →
          </span>
        </div>
      </div>
    </motion.article>
  );
}
