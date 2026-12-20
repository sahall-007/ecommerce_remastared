import { formatPrice } from '../../utils/formatPrice';

export default function VariantSelector({ variants, selected, onSelect }) {
  if (!variants || variants.length === 0) return null;

  const selectedIndex = variants.findIndex((v) =>
    selected?._id && v._id
      ? selected._id === v._id
      : selected?.name === v.name || selected === v
  );
  const currentIndex = selectedIndex >= 0 ? selectedIndex : 0;

  const handleChange = (e) => {
    const idx = Number(e.target.value);
    if (variants[idx]) {
      onSelect(variants[idx]);
    }
  };

  return (
    <div className="space-y-2 bg-gray-900/80 p-3.5 rounded-xl border border-gray-800">
      <div className="flex items-center justify-between">
        <label htmlFor="variant-dropdown" className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
          Select Variant (Color & Storage)
        </label>
        {selected && (
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${selected.stock > 0
              ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60'
              : 'bg-red-950/70 text-red-300 border border-red-800/60'
              }`}
          >
            {selected.stock > 0 ? `${selected.stock} units left` : 'Out of Stock'}
          </span>
        )}
      </div>

      {/* Sleek Custom Dropdown */}
      <div className="relative">
        <select
          id="variant-dropdown"
          value={currentIndex}
          onChange={handleChange}
          className="w-full appearance-none bg-gray-900 border border-gray-700 hover:border-blue-500 rounded-lg px-3.5 py-2.5 pr-10 text-sm font-medium text-gray-100 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 cursor-pointer transition-colors"
        >
          {variants.map((v, idx) => {
            const specs = [
              v.color && v.color,
              v.storage && v.storage,
            ]
              .filter(Boolean)
              .join(' | ') || v.name || `Option ${idx + 1}`;

            const priceStr = formatPrice(v.price);
            const stockStr = v.stock > 0 ? '' : ' [Out of stock]';

            return (
              <option key={v._id || idx} value={idx} className="bg-gray-900 text-gray-100">
                {specs} | {priceStr}{stockStr}
              </option>
            );
          })}
        </select>

        {/* Custom Chevron Icon */}
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
