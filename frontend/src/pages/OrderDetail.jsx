import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrderById } from '../api/orders';
import OrderItem from '../components/order/OrderItem';
import CancelModal from '../components/order/CancelModal';
import ReturnModal from '../components/order/ReturnModal';
import Modal from '../components/common/Modal';
import { PageLoader } from '../components/common/Loader';
import { formatDate, formatDateTime } from '../utils/formatDate';
import { formatPrice } from '../utils/formatPrice';

const STATUS_BADGES = {
  placed: 'bg-blue-950/70 text-blue-300 border border-blue-800/60',
  processing: 'bg-yellow-950/70 text-yellow-300 border border-yellow-800/60',
  shipped: 'bg-purple-950/70 text-purple-300 border border-purple-800/60',
  delivered: 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60',
  cancelled: 'bg-red-950/70 text-red-300 border border-red-800/60',
  return_requested: 'bg-orange-950/70 text-orange-300 border border-orange-800/60',
  return_approved: 'bg-teal-950/70 text-teal-300 border border-teal-800/60',
  return_rejected: 'bg-rose-950/70 text-rose-300 border border-rose-800/60',
};

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false);

  const fetchOrder = () => {
    setLoading(true);
    getOrderById(id)
      .then((res) => {
        setOrder(res.data?.data?.order || res.data?.data);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load order details'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  if (loading) return <PageLoader />;
  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-red-500 mb-4">{error || 'Order not found'}</p>
        <button onClick={() => navigate('/orders')} className="btn-primary text-sm">
          Back to Orders
        </button>
      </div>
    );
  }

  const { orderStatus, shippingAddress, items = [], returnRequest } = order;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <button
            onClick={() => navigate('/orders')}
            className="text-xs text-blue-400 hover:underline mb-1 inline-flex items-center"
          >
            ← Back to all orders
          </button>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-white">
              Order #{order.orderNumber}
            </h1>
            <span
              className={`badge ${STATUS_BADGES[orderStatus] || 'bg-gray-800 text-gray-300 border border-gray-700'} text-xs uppercase font-semibold`}
            >
              {orderStatus?.replace('_', ' ')}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>

        {/* Action Buttons based on status */}
        <div className="flex items-center space-x-2">
          {['placed', 'processing'].includes(orderStatus) && (
            <button
              onClick={() => setCancelOpen(true)}
              className="btn-danger text-sm py-2 px-4 shadow-sm"
            >
              Cancel Order
            </button>
          )}

          {orderStatus === 'delivered' && (
            <button
              onClick={() => setReturnOpen(true)}
              className="btn-primary text-sm py-2 px-4 shadow-sm"
            >
              Return Order
            </button>
          )}

          {orderStatus === 'return_rejected' && (
            <button
              onClick={() => setRejectionModalOpen(true)}
              className="text-sm text-red-400 hover:text-red-300 underline font-medium"
            >
              View Rejection Reason
            </button>
          )}
        </div>
      </div>

      {/* Return notice banner */}
      {orderStatus === 'return_approved' && (
        <div className="mb-6 p-4 bg-teal-950/50 border border-teal-800/60 rounded-xl flex items-center space-x-3 text-teal-300 text-sm">
          <span className="text-xl">✅</span>
          <div>
            <p className="font-semibold text-teal-200">Return Approved</p>
            <p className="text-xs text-teal-300/80">Refund has been credited to your ShopNow wallet balance.</p>
          </div>
        </div>
      )}

      {orderStatus === 'return_requested' && (
        <div className="mb-6 p-4 bg-orange-950/50 border border-orange-800/60 rounded-xl flex items-center space-x-3 text-orange-300 text-sm">
          <span className="text-xl">⏳</span>
          <div>
            <p className="font-semibold text-orange-200">Return Requested</p>
            <p className="text-xs text-orange-300/80">Your return request is currently under review by our admin team.</p>
          </div>
        </div>
      )}

      {orderStatus === 'cancelled' && order.cancellationReason && (
        <div className="mb-6 p-4 bg-red-950/50 border border-red-800/60 rounded-xl text-red-300 text-sm">
          <p className="font-semibold text-red-200">Cancellation Reason:</p>
          <p className="text-xs text-red-300/80 mt-1">{order.cancellationReason}</p>
        </div>
      )}

      {/* Main Order Details Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Ordered items */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-base font-semibold text-white mb-4">
            Items in this Order ({items.length})
          </h2>
          <div className="divide-y divide-gray-800">
            {items.map((item, idx) => (
              <OrderItem key={idx} item={item} />
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-800 space-y-2 text-sm">
            <div className="flex justify-between text-gray-400">
              <span>Subtotal</span>
              <span className="text-gray-200">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Delivery Charge</span>
              <span className="text-gray-200">{formatPrice(order.deliveryCharge || 50)}</span>
            </div>
            <div className="flex justify-between font-bold text-white text-base border-t border-gray-800 pt-2">
              <span>Grand Total</span>
              <span className="text-blue-400">{formatPrice(order.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Sidebar: Address & Payment */}
        <div className="space-y-6">
          {/* Shipping Address */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider text-xs">
              Shipping Address
            </h3>
            {shippingAddress ? (
              <div className="text-sm text-gray-300 space-y-1">
                <span className="badge bg-gray-800 text-gray-300 border border-gray-700 text-xs mb-1">
                  {shippingAddress.label || 'Default'}
                </span>
                <p className="font-medium text-white">{shippingAddress.street}</p>
                <p className="text-gray-400">
                  {shippingAddress.city}, {shippingAddress.state} - {shippingAddress.pincode}
                </p>
              </div>
            ) : (
              <p className="text-xs text-gray-400">No address recorded</p>
            )}
          </div>

          {/* Payment Info */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider text-xs">
              Payment Information
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="font-medium text-gray-900 uppercase">
                  {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Wallet'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Status</span>
                <span
                  className={`badge ${
                    order.paymentStatus === 'paid'
                      ? 'bg-green-100 text-green-800'
                      : order.paymentStatus === 'refunded'
                      ? 'bg-teal-100 text-teal-800'
                      : 'bg-yellow-100 text-yellow-800'
                  } capitalize`}
                >
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      <CancelModal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        orderId={order._id}
        onSuccess={fetchOrder}
      />

      {/* Return Modal */}
      <ReturnModal
        isOpen={returnOpen}
        onClose={() => setReturnOpen(false)}
        orderId={order._id}
        onSuccess={fetchOrder}
      />

      {/* Rejection Reason Modal */}
      <Modal
        isOpen={rejectionModalOpen}
        onClose={() => setRejectionModalOpen(false)}
        title="Return Request Rejected"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Your return request was reviewed and rejected for the following reason:
          </p>
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
            {returnRequest?.rejectionReason || 'No specific reason provided.'}
          </div>
          <button
            onClick={() => setRejectionModalOpen(false)}
            className="btn-primary w-full text-sm"
          >
            Close
          </button>
        </div>
      </Modal>
    </div>
  );
}
