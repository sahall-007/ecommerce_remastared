import { useState, useRef, useEffect } from 'react';
import Modal from '../common/Modal';
import toast from 'react-hot-toast';
import { returnOrder } from '../../api/orders';

export default function ReturnModal({ isOpen, onClose, orderId, onSuccess }) {
  const [reason, setReason] = useState('');
  const [photos, setPhotos] = useState([]); // [{ file, preview, id }]
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  // Clean up object URLs when modal unmounts or closes
  useEffect(() => {
    if (!isOpen) {
      photos.forEach((p) => {
        if (p.preview) URL.revokeObjectURL(p.preview);
      });
      setPhotos([]);
      setReason('');
    }
  }, [isOpen]);

  const handleFiles = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (!selectedFiles.length) return;

    setPhotos((prev) => {
      const remainingSlots = 5 - prev.length;
      if (remainingSlots <= 0) {
        toast.error('Maximum 5 photos allowed');
        return prev;
      }

      if (selectedFiles.length > remainingSlots) {
        toast(`Only ${remainingSlots} more photo(s) added (max 5 allowed)`);
      }

      const filesToAdd = selectedFiles.slice(0, remainingSlots).map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        id: `${file.name}-${Date.now()}-${Math.random()}`,
      }));

      return [...prev, ...filesToAdd];
    });

    // Reset input value so selecting again (or selecting same file) works every time
    if (fileRef.current) {
      fileRef.current.value = '';
    }
  };

  const handleRemovePhoto = (idToRemove) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === idToRemove);
      if (target?.preview) {
        URL.revokeObjectURL(target.preview);
      }
      return prev.filter((p) => p.id !== idToRemove);
    });
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error('Please provide a return reason');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('reason', reason.trim());
      photos.forEach((p) => formData.append('photos', p.file));
      await returnOrder(orderId, formData);
      toast.success('Return request submitted successfully');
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
        <p className="text-sm text-gray-300">Tell us why you want to return this order.</p>

        <div>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Enter reason for return (damaged, defective, wrong item, etc.)..."
            className="input-field resize-none text-sm"
          />
        </div>

        {/* Photos Selection Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-300">Attach Photos (Optional, max 5)</span>
            <span className="text-gray-400 font-medium">{photos.length}/5 photos</span>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFiles}
            className="hidden"
          />

          {/* Linear Small Photos Container */}
          {photos.length > 0 ? (
            <div className="flex items-center gap-2.5 overflow-x-auto p-2 bg-gray-900 rounded-xl border border-gray-800 scrollbar-thin">
              {photos.map((item, idx) => (
                <div
                  key={item.id}
                  className="relative w-14 h-14 rounded-lg border border-gray-700 bg-gray-950 flex-shrink-0 overflow-hidden shadow-2xs group"
                >
                  <img
                    src={item.preview}
                    alt={`Selected proof ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {/* Small X Icon in Top Right Corner */}
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(item.id)}
                    className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center text-[10px] font-bold shadow-xs transition-transform hover:scale-110 cursor-pointer"
                    title="Remove photo"
                  >
                    ✕
                  </button>
                </div>
              ))}

              {/* Add more photo button in the linear row */}
              {photos.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-14 h-14 rounded-lg border-2 border-dashed border-gray-700 hover:border-blue-500 bg-gray-900 hover:bg-blue-950/30 flex flex-col items-center justify-center text-gray-400 hover:text-blue-400 flex-shrink-0 transition-colors cursor-pointer"
                  title="Add another photo"
                >
                  <span className="text-base font-bold leading-none">+</span>
                  <span className="text-[10px] font-medium mt-0.5">Add</span>
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full py-3 px-4 border-2 border-dashed border-gray-700 hover:border-blue-500 rounded-xl flex items-center justify-center space-x-2 text-sm text-gray-400 hover:text-blue-400 hover:bg-blue-950/20 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Click to select photos (max 5)</span>
            </button>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex space-x-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="button"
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
