import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../../utils/formatPrice';

const DELIVERY_CHARGE = 50;

export default function CartSummary({ subtotal }) {
  const navigate = useNavigate();
  const grandTotal = subtotal + DELIVERY_CHARGE;

  return (
    <div className="card p-5">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-medium">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Delivery</span>
          <span className="font-medium">{formatPrice(DELIVERY_CHARGE)}</span>
        </div>
        <div className="border-t border-gray-200 pt-3 flex justify-between">
          <span className="font-semibold text-gray-900">Grand Total</span>
          <span className="font-bold text-lg text-blue-600">{formatPrice(grandTotal)}</span>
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
