export const DEFAULT_PRODUCT_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="none"><rect width="400" height="400" fill="%23F3F4F6"/><rect x="130" y="70" width="140" height="260" rx="24" fill="%23FFFFFF" stroke="%23E5E7EB" stroke-width="4"/><circle cx="200" cy="300" r="10" fill="%23E5E7EB"/><rect x="160" y="85" width="80" height="8" rx="4" fill="%23E5E7EB"/><rect x="145" y="105" width="110" height="175" rx="10" fill="%23EFF6FF"/><path d="M185 180L195 190L215 170" stroke="%233B82F6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="200" y="360" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="%239CA3AF">PhoneShop Device</text></svg>';

export const getImageUrl = (url) => {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return DEFAULT_PRODUCT_IMAGE;
  }
  const clean = url.trim();
  if (clean.startsWith('data:') || clean.startsWith('blob:')) {
    return clean;
  }
  // Dead placeholder services replacement
  if (clean.includes('via.placeholder.com')) {
    return DEFAULT_PRODUCT_IMAGE;
  }
  if (clean.startsWith('/uploads/')) {
    return `http://localhost:3000${clean}`;
  }
  if (clean.startsWith('/')) {
    return `http://localhost:3000${clean}`;
  }
  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    return clean;
  }
  return `http://localhost:3000/${clean}`;
};

export const handleImageError = (e) => {
  if (!e || !e.currentTarget) return;
  e.currentTarget.onerror = null;
  e.currentTarget.src = DEFAULT_PRODUCT_IMAGE;
};

