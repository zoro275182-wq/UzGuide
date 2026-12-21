const express = require('express');
const cors = require('cors');
const { recommendPlaces } = require('./utils/aiRecommender');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const rawData = require('./data/places.json');

// In-memory state initialized from JSON so real-time stock updates persist during runtime
const placesState = rawData.places.map((place) => ({
  ...place,
  catalog: place.catalog.map((item) => ({
    ...item,
    baseStock: item.stock
  }))
}));

function normalize(str = '') {
  return str.toLowerCase().replace(/ё/g, 'е').trim();
}

function formatPlaceForClient(place) {
  return {
    ...place,
    catalog: place.catalog.map(({ baseStock, ...item }) => item)
  };
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Metadata for filters (cities, districts, categories)
app.get('/api/meta', (req, res) => {
  res.json({
    cities: rawData.cities,
    categories: rawData.categories
  });
});

// GET /api/places?city=...&district=...&category=...&search=...
app.get('/api/places', (req, res) => {
  const { city, district, category, search } = req.query;

  let filtered = placesState;

  if (city && city !== 'Все') {
    filtered = filtered.filter((p) => normalize(p.city) === normalize(city));
  }

  if (district && district !== 'Все') {
    filtered = filtered.filter((p) => normalize(p.district) === normalize(district));
  }

  if (category && category !== 'Все') {
    filtered = filtered.filter((p) => normalize(p.category) === normalize(category));
  }

  if (search && search.trim()) {
    const q = normalize(search);
    filtered = filtered.filter((p) => {
      const inPlace =
        normalize(p.name).includes(q) ||
        normalize(p.address).includes(q) ||
        normalize(p.district).includes(q) ||
        normalize(p.city).includes(q) ||
        normalize(p.category).includes(q) ||
        (p.tags || []).some((t) => normalize(t).includes(q));

      const inCatalog = (p.catalog || []).some((item) => normalize(item.name).includes(q));
      return inPlace || inCatalog;
    });
  }

  res.json({
    total: filtered.length,
    places: filtered.map(formatPlaceForClient)
  });
});

// GET /api/places/:id
app.get('/api/places/:id', (req, res) => {
  const place = placesState.find((p) => p.id === req.params.id);
  if (!place) {
    return res.status(404).json({ error: 'Место не найдено' });
  }
  res.json(formatPlaceForClient(place));
});

// GET /api/places/:id/stock — real-time stock with subtle server-side simulation
app.get('/api/places/:id/stock', (req, res) => {
  const place = placesState.find((p) => p.id === req.params.id);
  if (!place) {
    return res.status(404).json({ error: 'Место не найдено' });
  }

  // Simulate realistic live stock changes for 1-2 random items on each poll
  const updatedItems = place.catalog.map((item) => {
    // 35% chance an item's stock changes slightly (-1, 0, or +1)
    if (Math.random() < 0.35 && item.price !== 'Бесплатно') {
      const delta = Math.random() < 0.6 ? -1 : 1;
      let nextStock = item.stock + delta;
      // Keep stock within reasonable bounds around baseStock so items don't stay empty forever
      if (nextStock < 0) nextStock = 0;
      if (nextStock === 0 && Math.random() < 0.4) {
        nextStock = Math.max(2, Math.floor(item.baseStock * 0.5));
      }
      if (nextStock > item.baseStock + 8) {
        nextStock = item.baseStock + 5;
      }
      item.stock = nextStock;
    }

    return {
      id: item.id,
      name: item.name,
      stock: item.stock,
      unit: item.unit,
      status:
        item.stock === 0
          ? 'out_of_stock'
          : item.stock <= 4
          ? 'low_stock'
          : 'in_stock'
    };
  });

  res.json({
    placeId: place.id,
    updatedAt: new Date().toISOString(),
    items: updatedItems
  });
});

// POST /api/ai/recommend
app.post('/api/ai/recommend', (req, res) => {
  const { query } = req.body || {};

  if (!query || typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({ error: 'Пожалуйста, введите запрос для ИИ-ассистента.' });
  }

  const result = recommendPlaces(placesState.map(formatPlaceForClient), query);
  res.json(result);
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Uzbekistan Smart Guide API running on http://localhost:${PORT}`);
  });
}

module.exports = app;
