import { useState, useRef, useCallback } from 'react';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';

export default function ImageZoom({ src, alt }) {
  const safeSrc = getImageUrl(src);
  const containerRef = useRef(null);
  const imgRef = useRef(null);

  const [isHovering, setIsHovering] = useState(false);
  const [lensPos, setLensPos] = useState({ x: 0, y: 0 });
  const [bgPos, setBgPos] = useState({ x: 0, y: 0 });
  const [bgSize, setBgSize] = useState({ width: 0, height: 0 });
  const [zoomLevel, setZoomLevel] = useState(2.5);

  const lensSize = 180; // Diameter of the circular magnifier in pixels

  const handleMouseMove = useCallback(
    (e) => {
      if (!containerRef.current || !imgRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const imgRect = imgRef.current.getBoundingClientRect();

      // Mouse position relative to the container
      const mouseContainerX = e.clientX - containerRect.left;
      const mouseContainerY = e.clientY - containerRect.top;

      // Mouse position relative to the actual rendered image
      const mouseImgX = e.clientX - imgRect.left;
      const mouseImgY = e.clientY - imgRect.top;

      // If mouse is outside the image bounds, hide magnifier
      if (
        mouseImgX < 0 ||
        mouseImgX > imgRect.width ||
        mouseImgY < 0 ||
        mouseImgY > imgRect.height
      ) {
        setIsHovering(false);
        return;
      }

      setIsHovering(true);
      setLensPos({ x: mouseContainerX, y: mouseContainerY });

      // Compute background size and position for the circular lens
      const scaledWidth = imgRect.width * zoomLevel;
      const scaledHeight = imgRect.height * zoomLevel;
      setBgSize({ width: scaledWidth, height: scaledHeight });

      // Center the zoomed point directly inside the circular lens
      const bgX = -(mouseImgX * zoomLevel - lensSize / 2);
      const bgY = -(mouseImgY * zoomLevel - lensSize / 2);
      setBgPos({ x: bgX, y: bgY });
    },
    [zoomLevel]
  );

  const handleMouseEnter = () => {
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
  };

  return (
    <div className="relative border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-sm select-none">
      {/* Top Bar with Info and Zoom Level Controls */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-gray-50/80 border-b border-gray-100 text-xs text-gray-500">
        <span className="font-medium flex items-center gap-1.5 text-gray-700">
          <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
          </svg>
          Hover to inspect details
        </span>
        <div className="flex items-center space-x-1">
          <span className="text-[11px] text-gray-400 mr-1">Zoom:</span>
          {[2, 2.5, 3].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setZoomLevel(level)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                zoomLevel === level
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {level}x
            </button>
          ))}
        </div>
      </div>

      {/* Main Image Container: Full size portrait with minimal padding to eliminate empty white space */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative w-full h-[450px] sm:h-[520px] bg-white flex items-center justify-center p-2 cursor-crosshair overflow-hidden"
      >
        <img
          ref={imgRef}
          src={safeSrc}
          alt={alt}
          className="w-full h-full object-contain pointer-events-none transition-transform duration-150"
          onError={handleImageError}
        />

        {/* Circular Magnifying Glass Lens */}
        {isHovering && (
          <div
            className="pointer-events-none absolute rounded-full border-2 border-white shadow-2xl ring-2 ring-blue-500/30 overflow-hidden"
            style={{
              width: `${lensSize}px`,
              height: `${lensSize}px`,
              left: `${lensPos.x}px`,
              top: `${lensPos.y}px`,
              transform: 'translate(-50%, -50%)',
              backgroundImage: `url("${safeSrc}")`,
              backgroundRepeat: 'no-repeat',
              backgroundSize: `${bgSize.width}px ${bgSize.height}px`,
              backgroundPosition: `${bgPos.x}px ${bgPos.y}px`,
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3), inset 0 0 10px rgba(0,0,0,0.15)',
              zIndex: 30,
            }}
          >
            {/* Subtle center reticle */}
            <div className="absolute inset-0 flex items-center justify-center opacity-30">
              <div className="w-2.5 h-[1.5px] bg-white shadow-xs" />
              <div className="h-2.5 w-[1.5px] bg-white shadow-xs absolute" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
