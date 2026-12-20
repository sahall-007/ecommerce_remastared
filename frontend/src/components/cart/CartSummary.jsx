import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../../utils/formatPrice';

const DELIVERY_CHARGE = 50;

export default function CartSummary({ subtotal }) {
  const navigate = useNavigate();
  const grandTotal = subtotal + DELIVERY_CHARGE;

  return (
    <div className="card p-5">
      <h2 className="text-lg font-semibold text-white mb-4">Order Summary</h2>
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Subtotal</span>
          <span className="font-medium text-gray-200">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Delivery</span>
          <span className="font-medium text-gray-200">{formatPrice(DELIVERY_CHARGE)}</span>
        </div>
        <div className="border-t border-gray-800 pt-3 flex justify-between">
          <span className="font-semibold text-white">Grand Total</span>
          <span className="font-bold text-lg text-blue-400">{formatPrice(grandTotal)}</span>
        </div>
      </div>
      <button
        onClick={() => navigate('/checkout')}
        className="btn-primary w-full mt-5 text-center"
      >
        Proceed to Checkout
      </button>
    </div>
  );
}
