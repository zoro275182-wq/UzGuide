import {
  MapPin,
  Building2,
  SlidersHorizontal,
  ShoppingBag,
  Utensils,
  HeartPulse,
  Wrench,
  GraduationCap,
  Palmtree,
  LayoutGrid
} from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORY_ICONS = {
  Все: LayoutGrid,
  Супермаркеты: ShoppingBag,
  'Еда и кафе': Utensils,
  ТРЦ: Building2,
  'Здоровье и аптеки': HeartPulse,
  Услуги: Wrench,
  'Учебные центры': GraduationCap,
  Отдых: Palmtree
};

export default function FilterBar({
  cities,
  categories,
  selectedCity,
  setSelectedCity,
  selectedDistrict,
  setSelectedDistrict,
  selectedCategory,
  setSelectedCategory,
  t
}) {
  const currentCityObj = cities.find((c) => c.name === selectedCity);
  const districts = currentCityObj ? currentCityObj.districts : [];
  const allCategories = ['Все', ...categories];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 space-y-3">
      {/* Quick City Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 shrink-0 mr-1">
          Города:
        </span>
        {['Все', ...cities.map((c) => c.name)].map((cityName) => {
          const active = selectedCity === cityName;
          return (
            <button
              key={cityName}
              type="button"
              onClick={() => {
                setSelectedCity(cityName);
                setSelectedDistrict('Все');
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                active
                  ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 shadow-sm shadow-emerald-500/20'
                  : 'glass-chip text-slate-300 hover:text-white'
              }`}
            >
              {cityName === 'Все' ? t.allCities : cityName}
            </button>
          );
        })}
      </div>

      {/* Main Filter Panel */}
      <div className="glass-panel rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mr-1">
            <SlidersHorizontal className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">{t.districtLabel}:</span>
          </div>

          <div className="relative">
            <Building2 className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedCity}
              onChange={(e) => {
                setSelectedCity(e.target.value);
                setSelectedDistrict('Все');
              }}
              className="pl-9 pr-8 py-2 rounded-xl bg-slate-900/85 border border-white/10 text-sm text-slate-100 focus:outline-none focus:border-amber-400/50 transition-colors cursor-pointer"
            >
              <option value="Все">{t.allCities}</option>
              {cities.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <MapPin className="w-4 h-4 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              disabled={selectedCity === 'Все' || districts.length === 0}
              className="pl-9 pr-8 py-2 rounded-xl bg-slate-900/85 border border-white/10 text-sm text-slate-100 focus:outline-none focus:border-emerald-400/50 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <option value="Все">{t.allDistricts}</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills with Icons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
          {allCategories.map((cat) => {
            const active = selectedCategory === cat;
            const Icon = CATEGORY_ICONS[cat] || LayoutGrid;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all inline-flex items-center gap-1.5 ${
                  active
                    ? 'text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/10'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeCategoryPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400 via-amber-400 to-amber-500 shadow-lg shadow-amber-500/30 -z-10"
                  />
                )}
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-slate-950' : 'text-amber-400/80'}`} />
                <span>{cat === 'Все' ? t.allCategories : cat}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
