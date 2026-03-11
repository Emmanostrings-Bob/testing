import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export default function HandTracker({ onTensionChange, onHandDetected, showDebug }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [landmarker, setLandmarker] = useState(null);
  const requestRef = useRef();

  const callbacksRef = useRef({ onTensionChange, onHandDetected, showDebug });
  useEffect(() => {
    callbacksRef.current = { onTensionChange, onHandDetected, showDebug };
  }, [onTensionChange, onHandDetected, showDebug]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        if (active) setLandmarker(handLandmarker);
      } catch (err) {
        console.error("Error initializing MediaPipe HandLandmarker", err);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!landmarker || !videoRef.current) return;

    let stream = null;
    let lastVideoTime = -1;

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      .then((s) => {
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      })
      .catch(err => {
        console.error("Webcam access denied", err);
      });

    const renderLoop = () => {
      if (videoRef.current && videoRef.current.readyState >= 2) {
        let startTimeMs = performance.now();
        if (lastVideoTime !== videoRef.current.currentTime) {
          lastVideoTime = videoRef.current.currentTime;
          const results = landmarker.detectForVideo(videoRef.current, startTimeMs);
          const cb = callbacksRef.current;
          
          if (results.landmarks && results.landmarks.length > 0) {
            cb.onHandDetected(true);
            const hand = results.landmarks[0];
            
            // Calculate tension: Avg distance from palm base (0) to fingertips (4,8,12,16,20)
            const wrist = hand[0];
            const tips = [4, 8, 12, 16, 20].map(i => hand[i]);
            
            let totalDist = 0;
            tips.forEach(tip => {
              const dx = tip.x - wrist.x;
              const dy = tip.y - wrist.y;
              const dz = tip.z - wrist.z;
              totalDist += Math.sqrt(dx*dx + dy*dy + dz*dz);
            });
            
            // Normalize distance roughly to 0-1 range
            // Typically fingertip distances to wrist range from 0.1 to 0.5 in normalized space
            const avgDist = totalDist / 5;
            const tension = Math.min(Math.max((avgDist - 0.2) * 3, 0), 1);
            
            cb.onTensionChange(tension);

            // Optional: Draw landmarks on debug canvas
            if (canvasRef.current && cb.showDebug) {
              const ctx = canvasRef.current.getContext('2d');
              ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
              ctx.fillStyle = '#00ff00';
              hand.forEach(point => {
                ctx.beginPath();
                ctx.arc(point.x * canvasRef.current.width, point.y * canvasRef.current.height, 3, 0, 2 * Math.PI);
                ctx.fill();
              });
            }
          } else {
            cb.onHandDetected(false);
            if (canvasRef.current && cb.showDebug) {
               const ctx = canvasRef.current.getContext('2d');
               ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            }
          }
        }
      }
      requestRef.current = requestAnimationFrame(renderLoop);
    };

    videoRef.current.addEventListener('loadeddata', () => {
       requestRef.current = requestAnimationFrame(renderLoop);
    });

    return () => {
      cancelAnimationFrame(requestRef.current);
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, [landmarker]);

  return (
    <div className={`fixed bottom-4 right-4 z-50 rounded-xl overflow-hidden border-2 border-white/20 shadow-2xl transition-all duration-300 ${showDebug ? 'w-48 h-36 opacity-100' : 'w-0 h-0 opacity-0'}`}>
      <video 
        ref={videoRef} 
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} 
        autoPlay 
        playsInline 
        muted
      />
      <canvas 
        ref={canvasRef} 
        width={192} 
        height={144} 
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', transform: 'scaleX(-1)' }} 
      />
    </div>
  );
}
