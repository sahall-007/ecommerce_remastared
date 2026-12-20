import { useState, useRef, useEffect, useCallback } from 'react';
import Modal from '../common/Modal';

export default function ImageCropperModal({
  isOpen,
  onClose,
  imageSrc,
  onCropComplete,
  onRemove,
}) {
  const [crop, setCrop] = useState({ x: 10, y: 10, width: 80, height: 80 }); // percentage
  const [activeHandle, setActiveHandle] = useState(null); // 'move' | 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se'
  const [dragStart, setDragStart] = useState({ mouseX: 0, mouseY: 0, crop: null });

  const imageRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setCrop({ x: 10, y: 10, width: 80, height: 80 });
      setActiveHandle(null);
    }
  }, [isOpen, imageSrc]);

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  const startDrag = (handle, e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveHandle(handle);
    setDragStart({
      mouseX: e.clientX,
      mouseY: e.clientY,
      crop: { ...crop },
    });
  };

  const onMouseMove = useCallback(
    (e) => {
      if (!activeHandle || !dragStart.crop || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const deltaX = ((e.clientX - dragStart.mouseX) / rect.width) * 100;
      const deltaY = ((e.clientY - dragStart.mouseY) / rect.height) * 100;
      const start = dragStart.crop;

      let newX = start.x;
      let newY = start.y;
      let newWidth = start.width;
      let newHeight = start.height;

      const minDim = 8; // minimum 8% width/height

      if (activeHandle === 'move') {
        newX = clamp(start.x + deltaX, 0, 100 - start.width);
        newY = clamp(start.y + deltaY, 0, 100 - start.height);
      } else {
        // Stretch breadth (horizontal)
        if (activeHandle.includes('e')) {
          newWidth = clamp(start.width + deltaX, minDim, 100 - start.x);
        } else if (activeHandle.includes('w')) {
          const maxDeltaX = start.width - minDim;
          const clampedDeltaX = clamp(deltaX, -start.x, maxDeltaX);
          newX = start.x + clampedDeltaX;
          newWidth = start.width - clampedDeltaX;
        }

        // Stretch length (vertical)
        if (activeHandle.includes('s')) {
          newHeight = clamp(start.height + deltaY, minDim, 100 - start.y);
        } else if (activeHandle.includes('n')) {
          const maxDeltaY = start.height - minDim;
          const clampedDeltaY = clamp(deltaY, -start.y, maxDeltaY);
          newY = start.y + clampedDeltaY;
          newHeight = start.height - clampedDeltaY;
        }
      }

      setCrop({
        x: Math.round(newX * 10) / 10,
        y: Math.round(newY * 10) / 10,
        width: Math.round(newWidth * 10) / 10,
        height: Math.round(newHeight * 10) / 10,
      });
    },
    [activeHandle, dragStart]
  );

  const onMouseUp = useCallback(() => {
    setActiveHandle(null);
  }, []);

  useEffect(() => {
    if (activeHandle) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      return () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };
    }
  }, [activeHandle, onMouseMove, onMouseUp]);

  const applyCrop = () => {
    const img = imageRef.current;
    if (!img) return;

    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;

    const cropX = Math.round((crop.x / 100) * naturalWidth);
    const cropY = Math.round((crop.y / 100) * naturalHeight);
    const cropW = Math.round((crop.width / 100) * naturalWidth);
    const cropH = Math.round((crop.height / 100) * naturalHeight);

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, cropW);
    canvas.height = Math.max(1, cropH);
    const ctx = canvas.getContext('2d');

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
        {/* Workspace: Image and Freeform Crop Outline */}
        <div className="w-full bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center p-3 select-none min-h-[360px]">
          <div
            ref={containerRef}
            className="relative inline-block max-w-full max-h-[460px] overflow-hidden"
          >
            <img
              ref={imageRef}
              src={imageSrc}
              crossOrigin="anonymous"
              alt="Source for cropping"
              className="max-h-[440px] max-w-full block object-contain pointer-events-none"
            />

            {/* Backdrop Shadow around Crop Box */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                boxShadow: 'inset 0 0 0 9999px rgba(0, 0, 0, 0.55)',
              }}
            />

            {/* Clear viewport over crop area */}
            <div
              style={{
                left: `${crop.x}%`,
                top: `${crop.y}%`,
                width: `${crop.width}%`,
                height: `${crop.height}%`,
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
              }}
              onMouseDown={(e) => startDrag('move', e)}
              className="absolute border-2 border-blue-400 bg-transparent cursor-move group select-none transition-shadow"
            >


              {/* Edge Hit Areas & Handles (for stretching length & breadth) */}
              {/* TOP EDGE */}
              <div
                onMouseDown={(e) => startDrag('n', e)}
                className="absolute -top-1.5 left-2 right-2 h-3.5 cursor-ns-resize flex items-center justify-center z-20 group/edge"
              >
                <div className="w-8 h-1.5 bg-white border border-blue-600 rounded-full shadow-xs group-hover/edge:bg-blue-500" />
              </div>

              {/* BOTTOM EDGE */}
              <div
                onMouseDown={(e) => startDrag('s', e)}
                className="absolute -bottom-1.5 left-2 right-2 h-3.5 cursor-ns-resize flex items-center justify-center z-20 group/edge"
              >
                <div className="w-8 h-1.5 bg-white border border-blue-600 rounded-full shadow-xs group-hover/edge:bg-blue-500" />
              </div>

              {/* LEFT EDGE */}
              <div
                onMouseDown={(e) => startDrag('w', e)}
                className="absolute -left-1.5 top-2 bottom-2 w-3.5 cursor-ew-resize flex items-center justify-center z-20 group/edge"
              >
                <div className="h-8 w-1.5 bg-white border border-blue-600 rounded-full shadow-xs group-hover/edge:bg-blue-500" />
              </div>

              {/* RIGHT EDGE */}
              <div
                onMouseDown={(e) => startDrag('e', e)}
                className="absolute -right-1.5 top-2 bottom-2 w-3.5 cursor-ew-resize flex items-center justify-center z-20 group/edge"
              >
                <div className="h-8 w-1.5 bg-white border border-blue-600 rounded-full shadow-xs group-hover/edge:bg-blue-500" />
              </div>

              {/* CORNER HANDLES */}
              {/* Top-Left */}
              <div
                onMouseDown={(e) => startDrag('nw', e)}
                className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-blue-600 rounded-sm cursor-nwse-resize z-30 shadow-md hover:scale-110 transition-transform"
              />
              {/* Top-Right */}
              <div
                onMouseDown={(e) => startDrag('ne', e)}
                className="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-blue-600 rounded-sm cursor-nesw-resize z-30 shadow-md hover:scale-110 transition-transform"
              />
              {/* Bottom-Left */}
              <div
                onMouseDown={(e) => startDrag('sw', e)}
                className="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-blue-600 rounded-sm cursor-nesw-resize z-30 shadow-md hover:scale-110 transition-transform"
              />
              {/* Bottom-Right */}
              <div
                onMouseDown={(e) => startDrag('se', e)}
                className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-blue-600 rounded-sm cursor-nwse-resize z-30 shadow-md hover:scale-110 transition-transform"
              />
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex flex-wrap gap-3 pt-2">
          {onRemove && (
            <button
              type="button"
              onClick={() => {
                onRemove();
                onClose();
              }}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-red-950/60 hover:bg-red-900/70 text-red-300 border border-red-800/70 transition-colors"
            >
              Remove Photo
            </button>
          )}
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
