import React, { useState, useRef } from 'react';

interface ZenStoreLoaderProps {
  /** Size of the loader container in pixels */
  size?: number;
  /** Image URL or node to place in the center */
  centerImage?: string;
  /** Set to true for full screen overlay, or false for inline component */
  fullScreen?: boolean;
}

export const ZenStoreLoader: React.FC<ZenStoreLoaderProps> = ({
  size = 180,
  centerImage = '/zenstore-logo-removebg-preview.png',
  fullScreen = true,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isConsumed, setIsConsumed] = useState(false);
  const [stoppedPos, setStoppedPos] = useState({ cx: 50, cy: 6 });

  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Calculates the dot's position on the circle (radius = 44) based on mouse cursor position
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;

    // Calculate angle in radians
    const angle = Math.atan2(dy, dx);

    // Map angle to SVG coordinates (Center at 50, 50 with Radius 44)
    const cx = 50 + 44 * Math.cos(angle);
    const cy = 50 + 44 * Math.sin(angle);

    setStoppedPos({ cx, cy });

    if (!isHovered) {
      setIsHovered(true);
      setIsConsumed(false);
      startCollisionCheck(angle);
    }
  };

  // Checks continuously when the rotating loop arc hits the locked dot angle
  const startCollisionCheck = (targetAngleRad: number) => {
    const startTime = performance.now();
    const loopDuration = 1800; // 1.8s matching animation-duration

    // Convert target angle to normalized degrees (0 to 360 starting from 12 o'clock)
    let targetDeg = (targetAngleRad * (180 / Math.PI) + 90) % 360;
    if (targetDeg < 0) targetDeg += 360;

    const checkCollision = (now: number) => {
      const elapsed = (now - startTime) % loopDuration;
      const currentArcStartDeg = (elapsed / loopDuration) * 360;

      // Distance between rotating arc head and frozen dot
      let diff = (targetDeg - currentArcStartDeg + 360) % 360;

      // When the arc head touches or passes the dot position
      if (diff <= 25 || diff >= 335) {
        setIsConsumed(true);
      } else {
        animationFrameRef.current = requestAnimationFrame(checkCollision);
      }
    };

    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = requestAnimationFrame(checkCollision);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsConsumed(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  return (
    <div
      className={`flex flex-col items-center justify-center bg-slate-50/90 backdrop-blur-md transition-all duration-300 ${
        fullScreen ? 'fixed inset-0 z-50 min-h-screen w-screen' : 'w-full py-12'
      }`}
    >
      {/* Ambient Background Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center">
        <div className="w-80 h-80 bg-emerald-200/30 rounded-full blur-3xl animate-pulse" />
      </div>

      {/* Main Loader Container */}
      <div
        ref={containerRef}
        className="relative flex items-center justify-center cursor-pointer"
        style={{ width: `${size}px`, height: `${size}px` }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* 2-Color Transition & Crisp Transparent Fade Out */}
            <linearGradient id="twoColorCompactFade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#042f2e" stopOpacity="1" />
              <stop offset="25%" stopColor="#0f766e" stopOpacity="1" />
              <stop offset="50%" stopColor="#10b981" stopOpacity="1" />
              <stop offset="75%" stopColor="#10b981" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Background Track Ring */}
          <circle
            cx="50"
            cy="50"
            r="44"
            stroke="#f1f5f9"
            strokeWidth="4"
          />

          {/* Rotating Arc Assembly */}
          <g className="animate-spin origin-center [animation-duration:1.8s]">
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="url(#twoColorCompactFade)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="120 160"
              strokeDashoffset="-10.5"
            />

            {/* Attached Dot Cap (Spins with arc when NOT hovered) */}
            {!isHovered && (
              <circle
                cx="50"
                cy="6"
                r="3.8"
                fill="#042f2e"
                className="drop-shadow-[0_0_6px_rgba(4,47,46,0.9)] transition-opacity duration-200"
              />
            )}
          </g>

          {/* Frozen Dot Cap (Stays fixed where mouse intercepted until loop touches it) */}
          {isHovered && (
            <circle
              cx={stoppedPos.cx}
              cy={stoppedPos.cy}
              r="3.8"
              fill="#042f2e"
              className={`drop-shadow-[0_0_6px_rgba(4,47,46,0.9)] transition-all duration-300 ${
                isConsumed ? 'opacity-0 scale-50' : 'opacity-100 scale-100'
              }`}
            />
          )}
        </svg>

        {/* Center Image / Logo Slot */}
        <div className="relative w-3/5 h-3/5 rounded-full overflow-hidden flex items-center justify-center bg-white shadow-inner p-1 pointer-events-none">
          {centerImage ? (
            <img
              src={centerImage}
              alt="Loading logo"
              className="w-full h-full object-contain rounded-full animate-pulse [animation-duration:3s]"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full rounded-full bg-emerald-50 text-emerald-700 font-semibold text-xs tracking-wider uppercase">
              ZenStore
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ZenStoreLoader;