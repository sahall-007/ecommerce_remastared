import { useState, useRef, useEffect } from 'react';
import Modal from '../common/Modal';

export default function ImageCropperModal({
  isOpen,
  onClose,
  imageSrc,
  onCropComplete,
}) {
  const [zoom, setZoom] = useState(1);
  const [crop, setCrop] = useState({ x: 10, y: 10, width: 80, height: 80 }); // percentage
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [aspectRatio, setAspectRatio] = useState('1:1'); // '1:1' or 'free'
  const imageRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setCrop({ x: 10, y: 10, width: 80, height: 80 });
    }
  }, [isOpen, imageSrc]);

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const deltaX = ((e.clientX - dragStart.x) / rect.width) * 100;
    const deltaY = ((e.clientY - dragStart.y) / rect.height) * 100;

    setCrop((prev) => {
      let newX = Math.max(0, Math.min(100 - prev.width, prev.x + deltaX));
      let newY = Math.max(0, Math.min(100 - prev.height, prev.y + deltaY));
      return { ...prev, x: newX, y: newY };
    });
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleSizeChange = (e) => {
    const size = Number(e.target.value);
    setCrop((prev) => {
      const w = size;
      const h = aspectRatio === '1:1' ? size : prev.height;
      return {
        ...prev,
        width: Math.min(100 - prev.x, w),
        height: Math.min(100 - prev.y, h),
      };
    });
  };

  const applyCrop = () => {
    const img = imageRef.current;
    if (!img) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const naturalWidth = img.naturalWidth;
    const naturalHeight = img.naturalHeight;

    const cropX = (crop.x / 100) * naturalWidth;
    const cropY = (crop.y / 100) * naturalHeight;
    const cropW = (crop.width / 100) * naturalWidth;
    const cropH = (crop.height / 100) * naturalHeight;

    canvas.width = Math.max(1, cropW);
    canvas.height = Math.max(1, cropH);

    ctx.drawImage(
      img,
      cropX,
      cropY,
      cropW,
      cropH,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const croppedUrl = canvas.toDataURL('image/jpeg', 0.92);
          onCropComplete(blob, croppedUrl);
          onClose();
        }
      },
      'image/jpeg',
      0.92
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Crop Image" size="lg">
      <div className="space-y-4">
        {/* Aspect Ratio & Size Controls */}
        <div className="flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-gray-500 font-medium">Aspect:</span>
            <button
              type="button"
              onClick={() => {
                setAspectRatio('1:1');
                setCrop((prev) => ({ ...prev, height: prev.width }));
              }}
              className={`px-2.5 py-1 rounded border font-medium ${
                aspectRatio === '1:1' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 text-gray-700'
              }`}
            >
              1:1 Square
            </button>
            <button
              type="button"
              onClick={() => setAspectRatio('free')}
              className={`px-2.5 py-1 rounded border font-medium ${
                aspectRatio === 'free' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 text-gray-700'
              }`}
            >
              Freeform
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-gray-500 font-medium">Box Size:</span>
            <input
              type="range"
              min="30"
              max="95"
              value={crop.width}
              onChange={handleSizeChange}
              className="w-28"
            />
          </div>
        </div>

        {/* Cropper Container */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="relative w-full h-80 bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center select-none"
        >
          <img
            ref={imageRef}
            src={imageSrc}
            alt="Source for cropping"
            className="max-h-full max-w-full object-contain pointer-events-none"
          />

          {/* Dark Overlay around Crop Box */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Crop Box Window */}
            <div
              style={{
                left: `${crop.x}%`,
                top: `${crop.y}%`,
                width: `${crop.width}%`,
                height: `${crop.height}%`,
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
              }}
              onMouseDown={handleMouseDown}
              className="absolute border-2 border-dashed border-blue-400 bg-transparent cursor-move pointer-events-auto flex items-center justify-center transition-all duration-75"
            >
              <div className="bg-blue-600/70 text-white text-[10px] px-1.5 py-0.5 rounded pointer-events-none font-mono">
                Drag to position
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-400 text-center">
          Click and drag the box to select your crop region, then click "Apply Crop".
        </p>

        {/* Actions */}
        <div className="flex space-x-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="button" onClick={applyCrop} className="btn-primary flex-1">
            Apply Crop
          </button>
        </div>
      </div>
    </Modal>
  );
}
