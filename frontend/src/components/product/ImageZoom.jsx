import { useState } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';

export default function ImageZoom({ src, alt }) {
  const safeSrc = getImageUrl(src);

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
      <TransformWrapper
        initialScale={1}
        minScale={0.5}
        maxScale={4}
        wheel={{ step: 0.1 }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <div>
            <div className="flex items-center justify-between p-2.5 bg-gray-50 border-b border-gray-100 text-xs text-gray-500">
              <span className="font-medium flex items-center gap-1">
                🔍 Hover/scroll to zoom
              </span>
              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={() => zoomOut()}
                  className="px-2 py-1 bg-white border border-gray-200 hover:bg-gray-100 rounded text-xs text-gray-700 font-semibold shadow-xs"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => resetTransform()}
                  className="px-2.5 py-1 bg-white border border-gray-200 hover:bg-gray-100 rounded text-xs text-gray-700 font-medium shadow-xs"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => zoomIn()}
                  className="px-2 py-1 bg-white border border-gray-200 hover:bg-gray-100 rounded text-xs text-gray-700 font-semibold shadow-xs"
                >
                  +
                </button>
              </div>
            </div>
            <TransformComponent wrapperStyle={{ width: '100%' }}>
              <img
                src={safeSrc}
                alt={alt}
                className="w-full h-88 sm:h-96 object-contain p-2"
                onError={handleImageError}
              />
            </TransformComponent>
          </div>
        )}
      </TransformWrapper>
    </div>
  );
}
