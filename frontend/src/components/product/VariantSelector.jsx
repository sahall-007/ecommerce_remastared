export default function VariantSelector({ variants, selected, onSelect }) {
  if (!variants || variants.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Select Variant</h3>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(variant)}
            className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all duration-200 ${
              selected?.name === variant.name
                ? 'bg-blue-500 border-blue-500 text-white shadow-sm'
                : 'border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600'
            } ${variant.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={variant.stock === 0}
          >
            {variant.name}
            {variant.stock === 0 && <span className="ml-1 text-xs">(OOS)</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
