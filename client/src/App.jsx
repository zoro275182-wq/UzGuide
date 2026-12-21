import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPinOff, RotateCcw, Compass } from 'lucide-react';
import { translations } from './i18n/translations';
import { askAiRecommend, fetchMeta, fetchPlaceById, fetchPlaces } from './api/client';
import Navbar from './components/Navbar';
import HeroSearch from './components/HeroSearch';
import FilterBar from './components/FilterBar';
import PlaceCard from './components/PlaceCard';
import PlaceDetailModal from './components/PlaceDetailModal';
import FloatingAiWidget from './components/FloatingAiWidget';

export default function App() {
  const [lang, setLang] = useState('ru');
  const t = translations[lang] || translations.ru;

  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCity, setSelectedCity] = useState('Все');
  const [selectedDistrict, setSelectedDistrict] = useState('Все');
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const [searchQuery, setSearchQuery] = useState('');

  const [places, setPlaces] = useState([]);
  const [loadingPlaces, setLoadingPlaces] = useState(true);
  const [error, setError] = useState('');

  const [selectedPlace, setSelectedPlace] = useState(null);
  const [aiWidgetOpen, setAiWidgetOpen] = useState(false);

  const [aiState, setAiState] = useState({
    loading: false,
    reply: '',
    recommendations: [],
    error: ''
  });

  // Load metadata (cities, districts, categories)
  useEffect(() => {
    fetchMeta()
      .then((data) => {
        setCities(data.cities || []);
        setCategories(data.categories || []);
      })
      .catch(() => {
        // Fallback if backend is starting up
      });
  }, []);

  // Fetch filtered places whenever filters or searchQuery change
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        setLoadingPlaces(true);
        setError('');
        const data = await fetchPlaces({
          city: selectedCity,
          district: selectedDistrict,
          category: selectedCategory,
          search: searchQuery
        });
        if (active) {
          setPlaces(data.places || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Не удалось загрузить места. Проверьте, запущен ли сервер.');
        }
      } finally {
        if (active) {
          setLoadingPlaces(false);
        }
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedCity, selectedDistrict, selectedCategory, searchQuery]);

  const handleSelectPlace = async (place) => {
    setSelectedPlace(place);
    try {
      const fresh = await fetchPlaceById(place.id);
      setSelectedPlace((prev) =>
        prev && prev.id === fresh.id
          ? { ...fresh, aiReason: prev.aiReason }
          : prev
      );
    } catch {
      // Keep initial place object if detail refresh fails
    }
  };

  const handleAskAi = async (query) => {
    setAiState({ loading: true, reply: '', recommendations: [], error: '' });
    try {
      const data = await askAiRecommend(query);
      setAiState({
        loading: false,
        reply: data.reply,
        recommendations: data.recommendations || [],
        error: ''
      });
    } catch (err) {
      setAiState({
        loading: false,
        reply: '',
        recommendations: [],
        error: err.message || 'Ошибка при обращении к ИИ-ассистенту.'
      });
    }
  };

  const handleResetFilters = () => {
    setSelectedCity('Все');
    setSelectedDistrict('Все');
    setSelectedCategory('Все');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-grid-pattern">
      <Navbar
        lang={lang}
        setLang={setLang}
        t={t}
        totalCount={places.length}
        onOpenAi={() => setAiWidgetOpen(true)}
      />

      <main className="flex-1 pb-20">
        <HeroSearch
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSelectPlace={handleSelectPlace}
          aiState={aiState}
          onAskAi={handleAskAi}
          onClearAi={() => setAiState({ loading: false, reply: '', recommendations: [], error: '' })}
          totalCount={places.length}
          t={t}
        />

        <FilterBar
          cities={cities}
          categories={categories}
          selectedCity={selectedCity}
          setSelectedCity={setSelectedCity}
          selectedDistrict={selectedDistrict}
          setSelectedDistrict={setSelectedDistrict}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          t={t}
        />

        {/* Results Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-7">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs sm:text-sm text-slate-400">
              {t.placesFound}:{' '}
              <span className="text-white font-semibold">{places.length}</span>
            </p>
            {(selectedCity !== 'Все' ||
              selectedDistrict !== 'Все' ||
              selectedCategory !== 'Все' ||
              searchQuery) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.resetFilters}
              </button>
            )}
          </div>

          {error && (
            <div className="glass-panel rounded-2xl p-6 border-rose-500/30 text-center text-rose-300 text-sm">
              {error}
            </div>
          )}

          {loadingPlaces ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, idx) => (
                <div
                  key={idx}
                  className="glass-panel rounded-2xl h-80 animate-pulse bg-white/[0.03]"
                />
              ))}
            </div>
          ) : places.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-panel rounded-3xl p-10 text-center max-w-md mx-auto mt-8"
            >
              <MapPinOff className="w-10 h-10 text-slate-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white">{t.emptyResultsTitle}</h3>
              <p className="text-sm text-slate-400 mt-1">{t.emptyResultsSubtitle}</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors"
              >
                {t.resetFilters}
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatePresence>
                {places.map((place, index) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    index={index}
                    onSelect={handleSelectPlace}
                    t={t}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-white/10 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            UzGuide AI — Агрегатор мест Узбекистана
          </span>
          <span>Ташкент • Самарканд • Бухара • Наманган • Фергана</span>
        </div>
      </footer>

      <PlaceDetailModal
        place={selectedPlace}
        onClose={() => setSelectedPlace(null)}
        t={t}
      />

      <FloatingAiWidget
        isOpen={aiWidgetOpen}
        setIsOpen={setAiWidgetOpen}
        onSelectPlace={handleSelectPlace}
        t={t}
      />
    </div>
  );
}
