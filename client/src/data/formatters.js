const FOOD_EMOJIS = {
  pizza: '🍕', burger: '🍔', sushi: '🍣', pasta: '🍝', salad: '🥗', dessert: '🍰', cake: '🎂',
  drink: '🥤', smoothie: '🥤', biryani: '🍛', chicken: '🍗', fish: '🐟', steak: '🥩', taco: '🌮',
  wrap: '🌯', sandwich: '🥪', soup: '🍲', 'ice cream': '🍦', coffee: '☕', tea: '🍵',
};

export function foodEmoji(title = '') {
  const lower = title.toLowerCase();
  return Object.entries(FOOD_EMOJIS).find(([key]) => lower.includes(key))?.[1] || '🍽️';
}

export function categoryEmoji(title = '') {
  const lower = title.toLowerCase();
  const matches = {
    pizza: '🍕', burger: '🍔', sushi: '🍣', pasta: '🍝', salad: '🥗', dessert: '🍰',
    drink: '🥤', biryani: '🍛', chicken: '🍗', seafood: '🦐', chinese: '🥡',
    indian: '🍛', mexican: '🌮', breakfast: '🥞',
  };
  return Object.entries(matches).find(([key]) => lower.includes(key))?.[1] || '🍽️';
}

export function restaurantEmoji(title = '') {
  const lower = title.toLowerCase();
  if (lower.includes('pizza')) return '🍕';
  if (lower.includes('burger')) return '🍔';
  if (lower.includes('sushi')) return '🍣';
  if (lower.includes('biryani')) return '🍛';
  if (lower.includes('bakery') || lower.includes('sweet')) return '🎂';
  return '🏪';
}

export function money(value) {
  return `₹${Number(value || 0).toFixed(2)}`;
}

export function platformName(platform) {
  if (platform === 'swiggy') return 'Swiggy';
  if (platform === 'zepto') return 'Zepto';
  return 'FlavourFusion';
}

export function readStoredJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
