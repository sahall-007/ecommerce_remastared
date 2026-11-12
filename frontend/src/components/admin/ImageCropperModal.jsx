import { useState, useRef, useEffect, useCallback } from 'react';
import Modal from '../common/Modal';

export default function ImageCropperModal({
  isOpen,
  onClose,
  imageSrc,
  onCropComplete,
}) {
  const [crop, setCrop] = useState({ x: 10, y: 10, width: 80, height: 80 }); // percentage
  const [activeHandle, setActiveHandle] = useState(null); // 'move' | 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se'
  const [dragStart, setDragStart] = useState({ mouseX: 0, mouseY: 0, crop: null });
  const [aspectMode, setAspectMode] = useState('free'); // 'free' | '1:1' | '16:9' | '4:3'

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

        // Locked aspect ratio adjustments if selected
        if (aspectMode === '1:1') {
          if (activeHandle === 'e' || activeHandle === 'w') {
            newHeight = Math.min(newWidth, 100 - newY);
          } else if (activeHandle === 'n' || activeHandle === 's') {
            newWidth = Math.min(newHeight, 100 - newX);
          } else {
            const side = Math.min(newWidth, newHeight);
            newWidth = side;
            newHeight = side;
          }
        }
      }

      setCrop({
        x: Math.round(newX * 10) / 10,
        y: Math.round(newY * 10) / 10,
        width: Math.round(newWidth * 10) / 10,
        height: Math.round(newHeight * 10) / 10,
      });
    },
    [activeHandle, dragStart, aspectMode]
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
    <Modal isOpen={isOpen} onClose={onClose} title="Crop & Resize Image" size="lg">
      <div className="space-y-4">
        {/* Controls Bar: Aspect Modes & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-gray-50 p-2.5 rounded-lg border border-gray-100">
          <div className="flex items-center space-x-2">
            <span className="text-gray-500 font-medium">Aspect Ratio:</span>
            {[
              { id: 'free', label: 'Freeform' },
              { id: '1:1', label: '1:1 Square' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setAspectMode(mode.id);
                  if (mode.id === '1:1') {
                    setCrop((prev) => ({
                      ...prev,
                      height: Math.min(prev.width, 100 - prev.y),
                    }));
                  }
                }}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                  aspectMode === mode.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-2 text-gray-600">
            <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-gray-200">
              {Math.round(crop.width)}% × {Math.round(crop.height)}%
            </span>
            <button
              type="button"
              onClick={() => setCrop({ x: 5, y: 5, width: 90, height: 90 })}
              className="text-[11px] text-blue-600 hover:underline font-medium"
            >
              Reset Box
            </button>
          </div>
        </div>

        {/* Workspace: Image and Freeform Crop Outline */}
        <div className="w-full bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center p-3 select-none min-h-[360px]">
          <div
            ref={containerRef}
            className="relative inline-block max-w-full max-h-[460px] overflow-hidden"
          >
            <img
              ref={imageRef}
              src={imageSrc}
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
              {/* Center Move Tag */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="bg-blue-600/80 text-white text-[10px] px-2 py-0.5 rounded-full font-mono shadow-xs backdrop-blur-xs">
                  Drag to move • Drag edges to stretch
                </span>
              </div>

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

        <div className="flex items-center justify-between text-xs text-gray-500 px-1">
          <p>
            💡 Drag any <strong>edge</strong> or <strong>corner handle</strong> to stretch length and breadth freely. Drag the <strong>center</strong> to reposition.
          </p>
        </div>

        {/* Modal Actions */}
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
