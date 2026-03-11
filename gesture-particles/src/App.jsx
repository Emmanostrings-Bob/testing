import React, { useState } from 'react';
import Scene from './Scene';
import Controls from './Controls';
import HandTracker from './HandTracker';
import { SHAPES } from './Constants';

function App() {
  const [currentShape, setCurrentShape] = useState(SHAPES.HEART);
  const [currentColor, setCurrentColor] = useState('#a855f7'); // default purple
  const [tension, setTension] = useState(0);
  const [showDebug, setShowDebug] = useState(false);
  const [handDetected, setHandDetected] = useState(false);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black font-sans">
      {/* 3D Scene Background */}
      <Scene 
        currentShape={currentShape} 
        color={currentColor} 
        tension={tension} 
      />

      {/* UI Overlay */}
      <Controls 
        currentShape={currentShape}
        onShapeChange={setCurrentShape}
        currentColor={currentColor}
        onColorChange={setCurrentColor}
        showDebug={showDebug}
        onToggleDebug={() => setShowDebug(!showDebug)}
        handDetected={handDetected}
      />

      {/* MediaPipe Webcam Logic */}
      <HandTracker 
        onTensionChange={setTension}
        onHandDetected={setHandDetected}
        showDebug={showDebug}
      />
    </main>
  );
}

export default App;
