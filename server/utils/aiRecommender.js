const CITY_ALIASES = {
  'Ташкент': ['ташкент', 'tashkent', 'столиц'],
  'Самарканд': ['самарканд', 'samarkand'],
  'Бухара': ['бухар', 'bukhara'],
  'Наманган': ['наманган', 'namangan'],
  'Фергана': ['ферган', 'fergana'],
  'Андижан': ['андижан', 'andijan'],
  'Нукус': ['нукус', 'nukus'],
  'Хива': ['хив', 'khiva']
};

const DISTRICT_ALIASES = {
  'Сергели': ['сергел', 'sergeli'],
  'Чиланзар': ['чиланзар', 'chilanzar'],
  'Юнусабад': ['юнусабад', 'yunusabad'],
  'Мирзо-Улугбек': ['мирзо-улугбек', 'мирзо улугбек', 'мустакиллик'],
  'Шайхантахур': ['шайхантахур', 'tashkent city', 'ташкент сити'],
  'Яккасарай': ['яккасара', 'руставели'],
  'Яшнабад': ['яшнабад'],
  'Алмазар': ['алмазар'],
  'Учтепа': ['учтеп'],
  'Мирабад': ['мирабад', 'нукусск'],
  'Старый город': ['старый город', 'ляби-хауз', 'ляби хауз'],
  'Сиаб': ['сиаб', 'регистан'],
  'Чорсу': ['чорсу'],
  'Ичан-Кала': ['ичан-кал', 'ичан кал'],
  'Центр': ['центр']
};

const CATEGORY_KEYWORDS = {
  'Супермаркеты': ['супермаркет', 'магазин', 'продукт', 'молоко', 'хлеб', 'багет', 'яйц', 'масло', 'творог', 'овощ', 'фрукт', 'корзинк', 'korzinka', 'makro', 'havas', 'baraka'],
  'Еда и кафе': ['плов', 'ош', 'еда', 'кафе', 'ресторан', 'поесть', 'покушать', 'обед', 'ужин', 'завтрак', 'самса', 'шашлык', 'чайхан', 'кофе', 'кофейн', 'торт', 'десерт', 'пирожн', 'лаваш', 'шаурм', 'бургер', 'фастфуд', 'суши', 'ролл', 'рамен', 'evos', 'oqtepa', 'safia', 'bon', 'yapona'],
  'ТРЦ': ['трц', 'молл', 'шопинг', 'кино', 'кинотеатр', 'imax', 'одежд', 'фудкорт', 'паркинг', 'compass', 'darvoza', 'atlas', 'tashkent city mall'],
  'Здоровье и аптеки': ['аптек', 'лекарств', 'врач', 'клиник', 'витамин', 'здоровь', 'таблетк', 'анализ', 'узи', 'мрт', 'терапевт', 'тонометр', 'oxymed', 'grand pharm', 'shox'],
  'Услуги': ['услуг', 'uzum', 'пункт выдач', 'пвз', 'посылк', 'автосервис', 'сто', 'мойк', 'детейлинг', 'машин', 'ремонт', 'шиномонтаж', 'барбершоп', 'стрижк', 'пострич', 'бород', 'парикмахер', 'цвет', 'букет', 'роз', 'подарок'],
  'Учебные центры': ['учебн', 'курс', 'обучен', 'ielts', 'английск', 'язык', 'программирован', 'frontend', 'python', 'математик', 'дтм', 'подготовк', 'репетитор', 'академ', 'najot', 'cambridge', 'thompson', 'proweb', 'everest', 'it park', 'coddy', 'кодди', 'филиал'],
  'Отдых': ['отдых', 'парк', 'погулят', 'прогулк', 'дет', 'аттракцион', 'достопримечательност', 'регистан', 'экскурс', 'музей', 'фитнес', 'спортзал', 'бассейн', 'саун', 'тренировк', 'велосипед', 'magic city', 'befit']
};

const STOP_WORDS = new Set([
  'где', 'сейчас', 'можно', 'купить', 'найти', 'найди', 'рядом', 'хороший', 'хорошую', 'хорошее',
  'лучший', 'лучшую', 'свежий', 'свежую', 'вкусный', 'вкусную', 'быстрый', 'быстро',
  'и', 'в', 'на', 'с', 'по', 'для', 'от', 'до', 'что', 'есть', 'ли', 'мне', 'нужен', 'нужна', 'нужно',
  'пожалуйста', 'подскажи', 'хочу', 'открыто', 'открытый', 'сходить', 'пойти', 'купить', 'заказать'
]);

function normalize(text = '') {
  return text.toLowerCase().replace(/ё/g, 'е').trim();
}

function stemRussian(word) {
  const w = normalize(word);
  if (w.length <= 3) return w;
  return w.replace(/(ями|ами|ого|его|ому|ему|ыми|ими|ая|яя|ое|ее|ые|ие|ую|юю|ов|ев|ей|ий|ый|ой|ам|ям|ах|ях|ом|ем|а|я|у|ю|ы|и|е|о)$/i, '');
}

function extractTokens(query) {
  return normalize(query)
    .split(/[\s,.;!?()«»"']+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w))
    .map((w) => ({ raw: w, stem: stemRussian(w) }));
}

function detectEntities(query) {
  const q = normalize(query);
  let matchedCity = null;
  let matchedDistrict = null;
  const matchedCategories = [];

  for (const [city, aliases] of Object.entries(CITY_ALIASES)) {
    if (aliases.some((alias) => q.includes(alias))) {
      matchedCity = city;
      break;
    }
  }

  for (const [district, aliases] of Object.entries(DISTRICT_ALIASES)) {
    if (aliases.some((alias) => q.includes(alias))) {
      matchedDistrict = district;
      break;
    }
  }

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => q.includes(kw))) {
      matchedCategories.push(category);
    }
  }

  const wantsOpenNow = q.includes('сейчас') || q.includes('открыт') || q.includes('круглосуточн') || q.includes('24/7');
  const tokens = extractTokens(query);

  return { matchedCity, matchedDistrict, matchedCategories, wantsOpenNow, tokens };
}

function tokenMatchesText(token, text) {
  if (!text) return false;
  const norm = normalize(text);
  if (norm.includes(token.raw)) return true;
  if (token.stem.length >= 3 && norm.includes(token.stem)) return true;
  return false;
}

function scorePlace(place, entities, rawQuery) {
  const q = normalize(rawQuery);
  let relevance = 0;
  let geoMatch = 0;
  const matchedItems = [];

  if (entities.matchedCity) {
    if (place.city === entities.matchedCity) {
      geoMatch += 25;
    } else {
      geoMatch -= 40;
    }
  }

  if (entities.matchedDistrict) {
    if (place.district === entities.matchedDistrict) {
      geoMatch += 35;
    } else {
      geoMatch -= 10;
    }
  }

  if (entities.matchedCategories.length > 0) {
    if (entities.matchedCategories.includes(place.category)) {
      relevance += 25;
    } else {
      relevance -= 10;
    }
  }

  if (q.includes('24/7') || q.includes('круглосуточн')) {
    if (normalize(place.schedule).includes('круглосуточн') || place.schedule.includes('24/7')) {
      relevance += 40;
    }
  }

  const nameNorm = normalize(place.name);
  const summaryNorm = normalize(place.aiSummary);
  const tagsNorm = (place.tags || []).map(normalize);

  const contentTokens = entities.tokens.filter(
    (t) =>
      !Object.values(CITY_ALIASES).flat().some((a) => t.raw.includes(a)) &&
      !Object.values(DISTRICT_ALIASES).flat().some((a) => t.raw.includes(a))
  );

  for (const token of contentTokens) {
    if (tokenMatchesText(token, nameNorm)) {
      relevance += 40;
    }
    if (tagsNorm.some((tag) => tokenMatchesText(token, tag))) {
      relevance += 30;
    }
    if (tokenMatchesText(token, summaryNorm)) {
      relevance += 15;
    }
  }

  for (const item of place.catalog || []) {
    const itemBlob = `${item.name} ${item.category || ''}`;
    let matched = false;
    for (const token of contentTokens) {
      if (tokenMatchesText(token, itemBlob)) {
        matched = true;
        break;
      }
    }
    if (matched && item.stock > 0) {
      relevance += 45;
      matchedItems.push(item);
    }
  }

  if (entities.wantsOpenNow && place.isOpen) {
    relevance += 8;
  }

  const totalScore = relevance + geoMatch + place.rating * 1.5;

  return {
    place,
    relevance,
    geoMatch,
    totalScore,
    matchedItems
  };
}

function buildAiMessage(query, topResults, entities) {
  if (!topResults.length) {
    return `По запросу «${query}» я не нашёл точных совпадений в базе. Попробуйте уточнить товар, заведение или район — например: «кофейня в центре», «суши в Ташкенте», «автосервис» или «цветы 24/7».`;
  }

  const best = topResults[0];
  const place = best.place;
  const items = best.matchedItems;

  if (items.length > 0) {
    const itemsPreview = items
      .slice(0, 3)
      .map((item) => `${item.name} (${item.stock} ${item.unit})`)
      .join(', ');

    return `Вот именно то, что вы искали! В ${place.name} (${place.city}, ${place.district}) сейчас есть в наличии: ${itemsPreview}. График работы: ${place.schedule}, рейтинг ${place.rating}★. Ниже — лучшие варианты по вашему запросу:`;
  }

  const locationHint = entities.matchedDistrict
    ? `в районе ${entities.matchedDistrict}`
    : entities.matchedCity
    ? `в городе ${entities.matchedCity}`
    : `(${place.city}, ${place.district})`;

  return `Отличный вариант ${locationHint} — ${place.name}! ${place.aiSummary} Режим работы: ${place.schedule}, рейтинг ${place.rating}★. Посмотрите также другие подходящие места ниже:`;
}

function recommendPlaces(places, query) {
  const entities = detectEntities(query);

  const scored = places
    .map((place) => scorePlace(place, entities, query))
    .filter((entry) => entry.relevance > 0 || entry.geoMatch >= 25)
    .sort((a, b) => b.totalScore - a.totalScore);

  const topResults = scored.slice(0, 4);
  const reply = buildAiMessage(query, topResults, entities);

  const recommendations = topResults.map(({ place, matchedItems }) => ({
    ...place,
    matchedItems,
    aiReason:
      matchedItems.length > 0
        ? `В наличии по вашему запросу: ${matchedItems.map((i) => `${i.name} — ${i.stock} ${i.unit}`).join('; ')}.`
        : place.aiSummary
  }));

  return {
    reply,
    detected: {
      city: entities.matchedCity,
      district: entities.matchedDistrict,
      categories: entities.matchedCategories
    },
    recommendations
  };
}

module.exports = { recommendPlaces };
