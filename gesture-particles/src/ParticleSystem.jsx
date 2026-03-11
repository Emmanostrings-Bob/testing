import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getShapePositions } from './Constants';

const PARTICLE_COUNT = 10000;

export default function ParticleSystem({ currentShape, color, tension }) {
  const pointsRef = useRef();
  
  // Memoize the target positions for the current shape so we only generate them once per shape change
  const targetPositions = useMemo(() => getShapePositions(currentShape, PARTICLE_COUNT), [currentShape]);
  
  // Create an initial array to hold the current positions (interpolated values)
  const currentPositions = useMemo(() => {
    return new Float32Array(targetPositions);
  }, []); // Only empty array on first mount, we mutate it directly later

  // Memoize geometry attributes
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
    return geo;
  }, [currentPositions]);

  // Handle animation and morphing in useFrame
  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position.array;
    
    // Dynamic factors based on hand tension
    // As tension increases (hand open), spread increases, turbulence increases
    const spreadScore = 1 + tension * 1.5; // Scale up to 2.5x
    const time = state.clock.getElapsedTime();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx3 = i * 3;
      
      // Look up target position
      let tx = targetPositions[idx3];
      let ty = targetPositions[idx3 + 1];
      let tz = targetPositions[idx3 + 2];

      // Apply spread
      tx *= spreadScore;
      ty *= spreadScore;
      tz *= spreadScore;

      // Add turbulence based on tension
      if (tension > 0) {
        // Pseudo-random noise based on index and time
        const noiseX = Math.sin(time * 2 + i) * 0.5 * tension;
        const noiseY = Math.cos(time * 2 + i * 1.1) * 0.5 * tension;
        const noiseZ = Math.sin(time * 2 + i * 1.2) * 0.5 * tension;
        
        tx += noiseX;
        ty += noiseY;
        tz += noiseZ;
      }

      // Smooth interpolation (lerping)
      // Lerp factor determines morph speed.
      const lerpFactor = 0.05 + tension * 0.02; // morph slightly faster when hand is open
      
      positions[idx3] += (tx - positions[idx3]) * lerpFactor;
      positions[idx3 + 1] += (ty - positions[idx3 + 1]) * lerpFactor;
      positions[idx3 + 2] += (tz - positions[idx3 + 2]) * lerpFactor;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    
    // Idle Animation: Slow rotation
    pointsRef.current.rotation.y = time * 0.1;
    // Breathing effect when no hand tension
    if (tension <= 0.05) {
      const breathe = 1 + Math.sin(time) * 0.05;
      pointsRef.current.scale.set(breathe, breathe, breathe);
    } else {
      pointsRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial 
        size={0.03} 
        color={color} 
        transparent={true} 
        opacity={0.8} 
        sizeAttenuation={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
