import { useState, useRef } from 'react';
import Modal from '../common/Modal';
import toast from 'react-hot-toast';
import { returnOrder } from '../../api/orders';

export default function ReturnModal({ isOpen, onClose, orderId, onSuccess }) {
  const [reason, setReason] = useState('');
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    setPhotos(files.slice(0, 5));
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error('Please provide a return reason');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('reason', reason);
      photos.forEach((f) => formData.append('photos', f));
      await returnOrder(orderId, formData);
      toast.success('Return request submitted');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit return');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Request Return">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">Tell us why you want to return this order.</p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          placeholder="Enter return reason..."
          className="input-field resize-none"
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Photos (optional, max 5)</label>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFiles}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="btn-secondary text-sm"
          >
            Upload Photos
          </button>
          {photos.length > 0 && (
            <p className="text-xs text-gray-500 mt-1">{photos.length} file(s) selected</p>
          )}
        </div>
        <div className="flex space-x-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            {loading ? 'Submitting...' : 'Submit Return'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
