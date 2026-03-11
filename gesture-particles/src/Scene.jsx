import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import ParticleSystem from './ParticleSystem';

export default function Scene({ currentShape, color, tension }) {
  return (
    <div className="absolute inset-0 w-full h-full bg-black pointer-events-auto">
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
        {/* Lights (though using AdditiveBlending unlit materials mostly, this helps if material changes) */}
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        
        {/* The core particle logic */}
        <ParticleSystem currentShape={currentShape} color={color} tension={tension} />
        
        {/* Interaction controls */}
        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          minDistance={5} 
          maxDistance={30}
          autoRotate={tension <= 0.05} // only auto-rotate when no hand tension
          autoRotateSpeed={0.5}
        />
        
        {/* Adds subtle background reflection although mostly black */}
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
