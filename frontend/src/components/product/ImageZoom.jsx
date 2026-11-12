import { useState } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';

export default function ImageZoom({ src, alt }) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      <TransformWrapper
        initialScale={1}
        minScale={0.5}
        maxScale={4}
        wheel={{ step: 0.1 }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <div>
            <div className="flex items-center justify-end space-x-2 p-2 bg-gray-50 border-b border-gray-100">
              <button onClick={() => zoomOut()} className="p-1.5 hover:bg-gray-200 rounded-lg text-xs text-gray-600 font-medium">−</button>
              <button onClick={() => resetTransform()} className="p-1.5 hover:bg-gray-200 rounded-lg text-xs text-gray-600 font-medium">Reset</button>
              <button onClick={() => zoomIn()} className="p-1.5 hover:bg-gray-200 rounded-lg text-xs text-gray-600 font-medium">+</button>
            </div>
            <TransformComponent wrapperStyle={{ width: '100%' }}>
              <img
                src={src}
                alt={alt}
                className="w-full h-80 object-contain"
                onError={(e) => { e.target.src = 'https://via.placeholder.com/400x320?text=No+Image'; }}
              />
            </TransformComponent>
          </div>
        )}
      </TransformWrapper>
    </div>
  );
}
