import { useEffect, useState, useMemo } from 'react';
import {
  getAdminOrders,
  updateAdminOrderStatus,
  processAdminReturn,
} from '../../api/admin';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Loader';
import { formatDate, formatDateTime } from '../../utils/formatDate';
import { formatPrice } from '../../utils/formatPrice';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';
import toast from 'react-hot-toast';

const STATUS_BADGES = {
  placed: 'bg-blue-950/70 text-blue-300 border border-blue-800/60',
  processing: 'bg-yellow-950/70 text-yellow-300 border border-yellow-800/60',
  shipped: 'bg-purple-950/70 text-purple-300 border border-purple-800/60',
  delivered: 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60',
  cancelled: 'bg-red-950/70 text-red-300 border border-red-800/60',
  return_requested: 'bg-orange-950/70 text-orange-300 border border-orange-800/60 animate-pulse',
  return_approved: 'bg-teal-950/70 text-teal-300 border border-teal-800/60',
  return_rejected: 'bg-rose-950/70 text-rose-300 border border-rose-800/60',
};

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Orders' },
  { value: 'placed', label: 'Placed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'return_requested', label: 'Return Requests' },
  { value: 'return_approved', label: 'Return Approved' },
  { value: 'return_rejected', label: 'Return Rejected' },
];

const EDITABLE_STATUSES = [
  { value: 'placed', label: 'Placed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [operatingId, setOperatingId] = useState(null);

  // Modals & Image Lightbox
  const [detailModal, setDetailModal] = useState({ isOpen: false, order: null });
  const [returnModal, setReturnModal] = useState({
    isOpen: false,
    order: null,
    rejectionReason: '',
    submitting: false,
  });
  const [previewImage, setPreviewImage] = useState(null);

  const fetchOrdersList = (currentPage = page, status = statusFilter, query = search) => {
    setLoading(true);
    getAdminOrders({
      page: currentPage,
      limit: 10,
      status: status !== 'all' ? status : '',
      search: query.trim(),
    })
      .then((res) => {
        const data = res.data?.data;
        const list = data?.orders || (Array.isArray(data) ? data : []);
        setOrders(list);
        setTotalPages(data?.pagination?.totalPages || data?.totalPages || 1);
        setTotal(data?.pagination?.total || data?.total || list.length);
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrdersList(page, statusFilter, search);
  }, [page, statusFilter]);

  // Handle escape key to close image lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewImage(null);
    };
    if (previewImage) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [previewImage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOrdersList(1, statusFilter, search);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    if (!newStatus) return;
    setOperatingId(orderId);
    try {
      await updateAdminOrderStatus(orderId, newStatus);
      toast.success(`Order status updated to "${newStatus.replace('_', ' ')}"`);
      fetchOrdersList(page, statusFilter, search);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setOperatingId(null);
    }
  };

  const handleProcessReturn = async (approved) => {
    const order = returnModal.order;
    if (!order) return;

    if (!approved && !returnModal.rejectionReason.trim()) {
      toast.error('Please provide a reason for rejecting the return request');
      return;
    }

    setReturnModal((prev) => ({ ...prev, submitting: true }));
    try {
      await processAdminReturn(order._id, {
        approved,
        rejectionReason: returnModal.rejectionReason.trim(),
      });
      toast.success(
        approved
          ? `Return approved! ₹${order.grandTotal} credited to customer's wallet.`
          : 'Return request rejected'
      );
      setReturnModal({ isOpen: false, order: null, rejectionReason: '', submitting: false });
      fetchOrdersList(page, statusFilter, search);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process return');
      setReturnModal((prev) => ({ ...prev, submitting: false }));
    }
  };

  const pendingReturnsCount = useMemo(() => {
    return orders.filter((o) => o.orderStatus === 'return_requested').length;
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Monitor incoming orders, track delivery statuses, and review customer return requests. ({total} total orders)
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="card p-4 space-y-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-thin">
          {STATUS_OPTIONS.map((opt) => {
            const isActive = statusFilter === opt.value;
            const isReturnRequested = opt.value === 'return_requested';

            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.value);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
              >
                <span>{opt.label}</span>
                {isReturnRequested && pendingReturnsCount > 0 && (
                  <span className="bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    {pendingReturnsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-md">
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Order ID (ORD-...)..."
              className="w-full pl-9 pr-3 py-2 border border-gray-700 rounded-lg text-sm bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 text-gray-100 placeholder-gray-500"
            />
          </div>
          <button type="submit" className="btn-secondary text-xs px-3.5 py-2">
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setPage(1);
                fetchOrdersList(1, statusFilter, '');
              }}
              className="text-xs text-gray-500 hover:text-gray-800 px-2"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {/* Orders Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <PageLoader />
        ) : orders.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <p className="font-semibold text-gray-700">No orders found</p>
            <p className="text-xs text-gray-400 mt-1">Try selecting another status tab or clearing search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-800/60 border-b border-gray-800 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-5">Order ID & Date</th>
                  <th className="py-3 px-5">Customer</th>
                  <th className="py-3 px-5">Items Summary</th>
                  <th className="py-3 px-5">Total & Payment</th>
                  <th className="py-3 px-5">Order Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {orders.map((order) => {
                  const isOperating = operatingId === order._id;
                  const firstItem = order.items?.[0];
                  const hasMoreItems = (order.items?.length || 0) > 1;
                  const isReturnRequested = order.orderStatus === 'return_requested';

                  return (
                    <tr
                      key={order._id}
                      className={`hover:bg-gray-850 transition-colors ${isReturnRequested ? 'bg-orange-950/20' : ''
                        }`}
                    >
                      {/* Order ID & Date */}
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => setDetailModal({ isOpen: true, order })}
                          className="font-mono font-bold text-blue-400 hover:text-blue-300 text-xs hover:underline block"
                        >
                          #{order.orderNumber}
                        </button>
                        <span className="text-[11px] text-gray-400">
                          {formatDateTime(order.createdAt)}
                        </span>
                      </td>

                      {/* Customer */}
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-white text-xs">
                          {order.user?.name || 'Customer'}
                        </div>
                        <div className="text-[11px] text-gray-400 truncate max-w-[150px]">
                          {order.user?.email || 'N/A'}
                        </div>
                      </td>

                      {/* Items Summary */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center space-x-2.5">
                          {firstItem && (
                            <img
                              src={getImageUrl(firstItem.image)}
                              alt={firstItem.productName}
                              className="w-9 h-9 rounded-md object-contain bg-gray-950 border border-gray-800 p-0.5 flex-shrink-0"
                              onError={handleImageError}
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-white truncate max-w-[180px]">
                              {firstItem?.productName || 'Item'}
                            </p>
                            <p className="text-[11px] text-gray-400">
                              Qty: {firstItem?.quantity}
                              {hasMoreItems && ` • +${order.items.length - 1} more`}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Total & Payment */}
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="font-bold text-white text-xs">
                          {formatPrice(order.grandTotal)}
                        </div>
                        <div className="flex items-center space-x-1 mt-0.5">
                          <span className="text-[10px] uppercase font-semibold text-gray-400">
                            {order.paymentMethod}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${order.paymentStatus === 'paid'
                                ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60'
                                : order.paymentStatus === 'refunded'
                                  ? 'bg-teal-950/70 text-teal-300 border border-teal-800/60'
                                  : 'bg-gray-800 text-gray-300 border border-gray-700'
                              }`}
                          >
                            {order.paymentStatus}
                          </span>
                        </div>
                      </td>

                      {/* Order Status Badge & Reason Snippet */}
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${STATUS_BADGES[order.orderStatus] || 'bg-gray-800 text-gray-300 border border-gray-700'
                            }`}
                        >
                          {order.orderStatus?.replace('_', ' ')}
                        </span>
                        {isReturnRequested && order.returnRequest?.reason && (
                          <p className="text-[11px] text-orange-400 truncate max-w-[180px] mt-1 font-medium">
                            "{order.returnRequest.reason}"
                          </p>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-2">
                        {/* Return Request Review Button */}
                        {isReturnRequested && (
                          <button
                            type="button"
                            onClick={() =>
                              setReturnModal({
                                isOpen: true,
                                order,
                                rejectionReason: '',
                                submitting: false,
                              })
                            }
                            className="px-2.5 py-1 text-xs font-bold rounded-lg bg-orange-600 hover:bg-orange-700 text-white shadow-xs transition-colors"
                          >
                            Review Return
                          </button>
                        )}

                        {/* Status Dropdown (for normal progression) */}
                        {!['return_requested', 'return_approved', 'return_rejected', 'cancelled'].includes(
                          order.orderStatus
                        ) && (
                            <select
                              value={order.orderStatus}
                              disabled={isOperating}
                              onChange={(e) => handleStatusChange(order._id, e.target.value)}
                              className="text-xs bg-gray-850 border border-gray-700 hover:border-gray-600 rounded-lg px-2 py-1 font-medium text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-600 cursor-pointer disabled:opacity-50"
                            >
                              {EDITABLE_STATUSES.map((st) => (
                                <option key={st.value} value={st.value} className="bg-gray-900 text-gray-200">
                                  Change to: {st.label}
                                </option>
                              ))}
                            </select>
                          )}

                        {/* View Full Details Button */}
                        <button
                          type="button"
                          onClick={() => setDetailModal({ isOpen: true, order })}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 transition-colors"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Order Details Modal */}
      <Modal
        isOpen={detailModal.isOpen}
        onClose={() => setDetailModal({ isOpen: false, order: null })}
        title={`Order Details #${detailModal.order?.orderNumber || ''}`}
        size="lg"
      >
        {detailModal.order && (
          <div className="space-y-6 text-sm">
            {/* Header Summary */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-gray-900 rounded-xl border border-gray-800">
              <div>
                <p className="text-xs text-gray-400">Placed on</p>
                <p className="font-semibold text-white">{formatDateTime(detailModal.order.createdAt)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Order Status</p>
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${STATUS_BADGES[detailModal.order.orderStatus]}`}>
                  {detailModal.order.orderStatus?.replace('_', ' ')}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-400">Payment</p>
                <p className="font-semibold text-white uppercase">
                  {detailModal.order.paymentMethod} ({detailModal.order.paymentStatus})
                </p>
              </div>
            </div>

            {/* Customer & Shipping Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 bg-gray-900/80 rounded-xl border border-gray-800">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Customer Information</h4>
                <p className="font-semibold text-white">{detailModal.order.user?.name || 'Customer'}</p>
                <p className="text-xs text-gray-400">{detailModal.order.user?.email || 'N/A'}</p>
              </div>
              <div className="p-3.5 bg-gray-900/80 rounded-xl border border-gray-800">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Shipping Address</h4>
                <p className="font-semibold text-white">{detailModal.order.shippingAddress?.label || 'Delivery Address'}</p>
                <p className="text-xs text-gray-300">{detailModal.order.shippingAddress?.street}</p>
                <p className="text-xs text-gray-400">
                  {detailModal.order.shippingAddress?.city}, {detailModal.order.shippingAddress?.state} - {detailModal.order.shippingAddress?.pincode}
                </p>
              </div>
            </div>

            {/* Items List */}
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Order Items ({detailModal.order.items?.length || 0})
              </h4>
              <div className="divide-y divide-gray-800 border border-gray-800 rounded-xl overflow-hidden bg-gray-900">
                {detailModal.order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-3 p-3 bg-gray-900">
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.productName}
                      className="w-12 h-12 rounded-lg object-contain bg-gray-950 border border-gray-800 p-1 flex-shrink-0"
                      onError={handleImageError}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{item.productName}</p>
                      <p className="text-xs text-gray-400">{item.variantName || 'Standard'}</p>
                      <p className="text-xs text-gray-400">
                        {formatPrice(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <div className="text-right font-bold text-white">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="p-3 bg-gray-900 rounded-xl space-y-1.5 text-xs border border-gray-800">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span className="text-gray-200">{formatPrice(detailModal.order.subtotal || detailModal.order.grandTotal - 50)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Delivery Charge</span>
                <span className="text-gray-200">{formatPrice(detailModal.order.deliveryCharge || 50)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-white pt-1.5 border-t border-gray-800">
                <span>Grand Total</span>
                <span className="text-blue-400">{formatPrice(detailModal.order.grandTotal)}</span>
              </div>
            </div>

            {/* Return Request Details & Photos (if present) */}
            {detailModal.order.returnRequest && (
              <div className="p-4 bg-orange-950/40 border border-orange-900/60 rounded-xl space-y-3">
                <h4 className="font-bold text-orange-300 text-xs uppercase tracking-wider">
                  Customer Return Request Details
                </h4>
                <div className="bg-gray-900 p-3 rounded-lg border border-gray-800">
                  <p className="text-xs font-semibold text-gray-400 mb-1">Customer Reason:</p>
                  <p className="text-sm text-white font-medium">
                    {detailModal.order.returnRequest.reason || 'No detailed reason specified.'}
                  </p>
                </div>

                {/* Return Proof Images */}
                {detailModal.order.returnRequest.photos && detailModal.order.returnRequest.photos.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-orange-300 mb-1.5">
                      Attached Photos ({detailModal.order.returnRequest.photos.length}) — Click to enlarge:
                    </p>
                    <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-thin">
                      {detailModal.order.returnRequest.photos.map((photoUrl, idx) => (
                        <div
                          key={idx}
                          onClick={() => setPreviewImage(getImageUrl(photoUrl))}
                          className="w-14 h-14 rounded-lg overflow-hidden border border-orange-800/60 hover:border-blue-500 bg-gray-950 cursor-pointer shadow-2xs hover:shadow-sm transition-all group relative flex-shrink-0"
                          title="Click to view large image"
                        >
                          <img
                            src={getImageUrl(photoUrl)}
                            alt={`Return proof ${idx + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-150"
                            onError={handleImageError}
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-colors">
                            <span className="text-white opacity-0 group-hover:opacity-100 text-[10px] font-bold">🔍</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {detailModal.order.returnRequest.rejectionReason && (
                  <div className="text-xs text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">
                    <strong>Admin Rejection Reason:</strong> {detailModal.order.returnRequest.rejectionReason}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Return Request Review Modal */}
      <Modal
        isOpen={returnModal.isOpen}
        onClose={() => setReturnModal({ isOpen: false, order: null, rejectionReason: '', submitting: false })}
        title="Review Return Request"
        size="md"
      >
        {returnModal.order && (
          <div className="space-y-5 text-sm">
            {/* Reason Box */}
            <div className="p-4 bg-orange-950/40 border border-orange-900/60 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-orange-300 uppercase">Customer Return Reason</span>
                <span className="text-[11px] text-orange-400 font-mono">
                  Order #{returnModal.order.orderNumber}
                </span>
              </div>
              <div className="bg-gray-900 p-3 rounded-lg border border-gray-800 shadow-2xs">
                <p className="text-sm text-gray-200 font-medium">
                  "{returnModal.order.returnRequest?.reason || 'No detailed reason specified.'}"
                </p>
              </div>

              {/* Photos submitted by user */}
              {returnModal.order.returnRequest?.photos && returnModal.order.returnRequest.photos.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold text-orange-300 mb-1.5">
                    Proof Photos ({returnModal.order.returnRequest.photos.length}) — Click to enlarge:
                  </p>
                  <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-thin">
                    {returnModal.order.returnRequest.photos.map((photoUrl, idx) => (
                      <div
                        key={idx}
                        onClick={() => setPreviewImage(getImageUrl(photoUrl))}
                        className="w-14 h-14 rounded-lg overflow-hidden border border-orange-800/60 hover:border-blue-500 bg-gray-950 cursor-pointer shadow-2xs hover:shadow-sm transition-all group relative flex-shrink-0"
                        title="Click to view large image"
                      >
                        <img
                          src={getImageUrl(photoUrl)}
                          alt={`Return proof ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-150"
                          onError={handleImageError}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-colors">
                          <span className="text-white opacity-0 group-hover:opacity-100 text-[10px] font-bold">🔍</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No photos were attached with this return request.</p>
              )}

              <div className="pt-2 border-t border-orange-900/60 flex items-center justify-between text-xs text-orange-300">
                <span>Total Refund to Wallet:</span>
                <span className="font-bold text-base text-white">
                  {formatPrice(returnModal.order.grandTotal)}
                </span>
              </div>
            </div>

            {/* Rejection Reason Input */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                Rejection Reason (Required if rejecting):
              </label>
              <textarea
                rows={3}
                value={returnModal.rejectionReason}
                onChange={(e) => setReturnModal((prev) => ({ ...prev, rejectionReason: e.target.value }))}
                placeholder="e.g. Not an acceptable reason for returning..."
                className="w-full p-2.5 border border-gray-700 bg-gray-900 rounded-xl text-sm text-gray-100 focus:ring-2 focus:ring-blue-600 focus:outline-none resize-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                disabled={returnModal.submitting}
                onClick={() => handleProcessReturn(false)}
                className="btn-danger flex-1 py-2.5 text-sm disabled:opacity-50"
              >
                Return
              </button>
              <button
                type="button"
                disabled={returnModal.submitting}
                onClick={() => handleProcessReturn(true)}
                className="btn-primary flex-1 py-2.5 text-sm bg-teal-600 hover:bg-teal-700 border-teal-600 disabled:opacity-50"
              >
                Approve
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Large Image Lightbox Preview */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm cursor-zoom-out animate-in fade-in duration-150"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[85vh] bg-[#111827] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl p-2 cursor-default flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="absolute top-3 right-3 z-10 w-8 h-8 bg-black/70 hover:bg-black/90 text-white rounded-full flex items-center justify-center shadow-lg transition-colors cursor-pointer text-sm font-bold border border-gray-700"
            >
              ✕
            </button>
            <img
              src={previewImage}
              alt="Return proof full view"
              className="max-h-[80vh] max-w-full w-auto h-auto object-contain rounded-xl select-none"
              onError={handleImageError}
            />
          </div>
        </div>
      )}
    </div>
  );
}
