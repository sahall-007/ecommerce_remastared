import { useState } from 'react';
import { useDispatch } from 'react-redux';
import Modal from '../common/Modal';
import toast from 'react-hot-toast';
import { cancelOrder } from '../../api/orders';

export default function CancelModal({ isOpen, onClose, orderId, onSuccess }) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!reason.trim()) {
      toast.error('Please provide a cancellation reason');
      return;
    }
    setLoading(true);
    try {
      await cancelOrder(orderId, { reason });
      toast.success('Order cancelled successfully');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cancel Order">
      <div className="space-y-4">
        <p className="text-sm text-gray-300">Please tell us why you want to cancel this order.</p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          placeholder="Enter cancellation reason..."
          className="input-field resize-none"
        />
        <div className="flex space-x-3">
          <button onClick={onClose} className="btn-secondary flex-1">Keep Order</button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="btn-danger flex-1 disabled:opacity-50"
          >
            {loading ? 'Cancelling...' : 'Cancel Order'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
