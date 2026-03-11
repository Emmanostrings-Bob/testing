export const SHAPES = {
  HEART: 'heart',
  FLOWER: 'flower',
  SATURN: 'saturn',
  BUDDHA: 'buddha',
  FIREWORKS: 'fireworks'
};

const randomRange = (min, max) => Math.random() * (max - min) + min;

// Generate positions for a heart shape
function generateHeart(count) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = Math.random() * Math.PI * 2;
    const padding = randomRange(0.9, 1.1);
    
    // Heart math formula
    let x = 16 * Math.pow(Math.sin(t), 3);
    let y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    let z = randomRange(-2, 2);

    // Scale down
    x *= 0.15 * padding;
    y *= 0.15 * padding;
    
    positions[i * 3] = x;
    positions[i * 3 + 1] = y + 0.5;
    positions[i * 3 + 2] = z;
  }
  return positions;
}

// Generate positions for a flower shape
function generateFlower(count) {
  const positions = new Float32Array(count * 3);
  // rose curve: r = a * cos(k * theta)
  const k = 5; // number of petals
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const rBase = Math.cos(k * theta);
    const r = randomRange(0, 1) > 0.5 ? rBase * randomRange(2, 3) : randomRange(0, 1.5) * rBase;
    
    const x = r * Math.cos(theta);
    const y = r * Math.sin(theta);
    const z = randomRange(-0.5, 0.5);

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }
  return positions;
}

// Generate positions for Saturn (combines sphere and rings)
function generateSaturn(count) {
  const positions = new Float32Array(count * 3);
  const ringCount = Math.floor(count * 0.6);
  const sphereCount = count - ringCount;

  // Ring
  for (let i = 0; i < ringCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = randomRange(2.2, 3.8);
    positions[i * 3] = r * Math.cos(theta);
    positions[i * 3 + 1] = randomRange(-0.1, 0.1);
    positions[i * 3 + 2] = r * Math.sin(theta);
  }

  // Sphere
  for (let i = ringCount; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(randomRange(-1, 1));
    const r = randomRange(0, 1.5);
    
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }

  // Tilt the whole shape a bit
  const tilt = 0.3;
  for (let i = 0; i < count; i++) {
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];
    positions[i * 3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
    positions[i * 3 + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
  }

  return positions;
}

// Generate positions for a Buddha silhouette approximation
function generateBuddha(count) {
  const positions = new Float32Array(count * 3);
  
  // We'll create overlapping 2D regions (spheres/ovals flattened)
  // Head: 10%, Torso: 40%, Legs (Lotus base): 50%
  const headCount = Math.floor(count * 0.1);
  const torsoCount = Math.floor(count * 0.4);
  const legCount = count - headCount - torsoCount;

  let idx = 0;
  
  // Head
  for (let i = 0; i < headCount; i++, idx++) {
    const r = randomRange(0, 0.6);
    const theta = Math.random() * Math.PI * 2;
    positions[idx * 3] = r * Math.cos(theta);
    positions[idx * 3 + 1] = r * Math.sin(theta) + 2.5;
    positions[idx * 3 + 2] = randomRange(-0.5, 0.5);
  }

  // Torso
  for (let i = 0; i < torsoCount; i++, idx++) {
    const r = Math.sqrt(Math.random()); 
    const theta = Math.random() * Math.PI * 2;
    // Stretch torso slightly vertically and wider at bottom
    const x = r * Math.cos(theta) * (1 + 0.3 * (1 - r * Math.sin(theta)));
    const y = r * Math.sin(theta) * 1.5 + 0.5;
    positions[idx * 3] = x;
    positions[idx * 3 + 1] = y;
    positions[idx * 3 + 2] = randomRange(-0.8, 0.8);
  }

  // base (Legs crossed)
  for (let i = 0; i < legCount; i++, idx++) {
    const r = randomRange(0, 1);
    const theta = Math.random() * Math.PI * 2;
    // Wide and flat oval
    positions[idx * 3] = r * Math.cos(theta) * 2.8;
    positions[idx * 3 + 1] = r * Math.sin(theta) * 0.5 - 1.2;
    positions[idx * 3 + 2] = randomRange(-1, 1);
  }

  return positions;
}

// Generate positions for Fireworks (expanding outwards from center)
function generateFireworks(count) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Generate rays from center with high variance in length
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(randomRange(-1, 1));
    // exponential decay for the radius so more particles near center, fewer far away
    let r = Math.pow(Math.random(), 3) * 6;
    if (Math.random() > 0.8) r *= 1.5; // Some longer streams
    
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  return positions;
}

export const getShapePositions = (shape, count = 10000) => {
  switch (shape) {
    case SHAPES.HEART: return generateHeart(count);
    case SHAPES.FLOWER: return generateFlower(count);
    case SHAPES.SATURN: return generateSaturn(count);
    case SHAPES.BUDDHA: return generateBuddha(count);
    case SHAPES.FIREWORKS: return generateFireworks(count);
    default: return generateSphere(count);
  }
};

function generateSphere(count) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(randomRange(-1, 1));
    const r = randomRange(0, 3);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  return positions;
}
