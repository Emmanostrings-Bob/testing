import React from 'react';
import { SHAPES } from './Constants';
import { Settings2, Camera, Palette, Triangle } from 'lucide-react';

export default function Controls({ 
  currentShape, 
  onShapeChange, 
  currentColor, 
  onColorChange, 
  showDebug, 
  onToggleDebug,
  handDetected
}) {
  return (
    <div className="fixed top-4 left-4 z-50 flex flex-col gap-4 max-w-xs w-full">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 p-5 rounded-2xl shadow-2xl text-white">
        
        {/* Status Indicator */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Triangle className="w-5 h-5 text-purple-400" fill="currentColor" />
            Particle Flow
          </h1>
          <div className="flex items-center gap-2 text-sm bg-black/30 px-3 py-1 rounded-full">
            <span className={`w-2.5 h-2.5 rounded-full ${handDetected ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.8)]' : 'bg-red-400'}`}></span>
            {handDetected ? 'Tracking' : 'No Hand'}
          </div>
        </div>

        {/* Shape Picker */}
        <div className="mb-6">
          <label className="text-sm text-gray-300 font-medium mb-2 flex items-center gap-2">
            <Settings2 className="w-4 h-4" />
            Shape Template
          </label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {Object.values(SHAPES).map((shape) => (
              <button
                key={shape}
                onClick={() => onShapeChange(shape)}
                className={`capitalize text-sm py-2 px-3 rounded-xl transition-all duration-300 border ${
                  currentShape === shape 
                    ? 'bg-purple-500/80 border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.5)]' 
                    : 'bg-black/30 border-white/10 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                {shape}
              </button>
            ))}
          </div>
        </div>

        {/* Color Picker & Debug Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <label className="text-sm text-gray-300 font-medium mb-2 flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Theme
            </label>
            <div className="flex items-center gap-2 bg-black/30 p-1.5 rounded-xl border border-white/10 relative">
              <input 
                type="color" 
                value={currentColor} 
                onChange={(e) => onColorChange(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer opacity-0 absolute inset-0 z-10"
              />
              <div 
                className="w-8 h-8 rounded-lg shadow-inner border border-white/20" 
                style={{ backgroundColor: currentColor }}
              />
              <span className="text-xs font-mono px-1 uppercase">{currentColor}</span>
            </div>
          </div>

          <div className="flex flex-col items-end">
            <label className="text-sm text-gray-300 font-medium mb-2 flex items-center gap-2">
               Debug
            </label>
            <button
              onClick={onToggleDebug}
              className={`p-2.5 rounded-xl transition-colors border ${
                showDebug 
                  ? 'bg-blue-500/30 border-blue-400/50 text-blue-200' 
                  : 'bg-black/30 border-white/10 hover:bg-white/10 text-gray-400'
              }`}
              title="Toggle Camera Debug"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>
        </div>

      </div>

      {/* Helper text */}
      <div className="bg-black/40 backdrop-blur-sm border border-white/10 p-4 rounded-xl text-xs text-gray-300 leading-relaxed shadow-lg">
        <p>👋 Show your hand to the camera.</p>
        <p className="mt-1">✊ Close fist to pull particles together.</p>
        <p className="mt-1">🖐 Open hand to push particles apart.</p>
      </div>
    </div>
  );
}
