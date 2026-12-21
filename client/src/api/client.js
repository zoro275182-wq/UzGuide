const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Ошибка сервера (${response.status})`);
  }

  return response.json();
}

export function fetchMeta() {
  return request('/api/meta');
}

export function fetchPlaces({ city, district, category, search } = {}) {
  const params = new URLSearchParams();
  if (city && city !== 'Все') params.set('city', city);
  if (district && district !== 'Все') params.set('district', district);
  if (category && category !== 'Все') params.set('category', category);
  if (search && search.trim()) params.set('search', search.trim());

  const qs = params.toString();
  return request(`/api/places${qs ? `?${qs}` : ''}`);
}

export function fetchPlaceById(id) {
  return request(`/api/places/${encodeURIComponent(id)}`);
}

export function fetchPlaceStock(id) {
  return request(`/api/places/${encodeURIComponent(id)}/stock`);
}

export function askAiRecommend(query) {
  return request('/api/ai/recommend', {
    method: 'POST',
    body: JSON.stringify({ query })
  });
}
