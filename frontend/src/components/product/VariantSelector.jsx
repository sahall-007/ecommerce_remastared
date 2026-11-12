import { formatPrice } from '../../utils/formatPrice';

export default function VariantSelector({ variants, selected, onSelect }) {
  if (!variants || variants.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Select Variant / Specs</h3>
        {selected && (
          <span className="text-xs text-blue-600 font-medium">
            {[selected.color, selected.storage].filter(Boolean).join(' • ') || selected.name}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {variants.map((variant, idx) => {
          const isSelected =
            selected?._id && variant._id
              ? selected._id === variant._id
              : selected?.name === variant.name || selected === variant;
          const label =
            [variant.color, variant.storage].filter(Boolean).join(' - ') ||
            variant.name ||
            `Option ${idx + 1}`;

          return (
            <button
              key={variant._id || idx}
              type="button"
              onClick={() => onSelect(variant)}
              disabled={variant.stock === 0}
              className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all duration-200 ${
                isSelected
                  ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20 shadow-xs'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/60 bg-white'
              } ${variant.stock === 0 ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`}
            >
              <div>
                <p className="text-sm font-semibold text-gray-900">{label}</p>
                {variant.color && variant.storage && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    Color: {variant.color} | Storage: {variant.storage}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">{formatPrice(variant.price)}</p>
                <span
                  className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    variant.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {variant.stock > 0 ? `${variant.stock} left` : 'Out of Stock'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
