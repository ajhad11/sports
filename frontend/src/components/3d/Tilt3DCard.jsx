import React, { useState, useRef } from 'react';

export default function Tilt3DCard({ children, className = '', style = {}, maxTilt = 12, scale = 1.02 }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, glareX: 50, glareY: 50, opacity: 0 });

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = mouseX / width;
    const yPct = mouseY / height;

    const tiltX = (0.5 - yPct) * maxTilt;
    const tiltY = (xPct - 0.5) * maxTilt;

    setTilt({
      x: tiltX,
      y: tiltY,
      glareX: xPct * 100,
      glareY: yPct * 100,
      opacity: 0.15,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, glareX: 50, glareY: 50, opacity: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{
        transformStyle: 'preserve-3d',
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(${tilt.opacity > 0 ? scale : 1}, ${tilt.opacity > 0 ? scale : 1}, 1)`,
        transition: tilt.opacity > 0 ? 'transform 0.08s ease-out' : 'transform 0.5s ease-out',
        position: 'relative',
        ...style,
      }}
    >
      {children}

      {/* Dynamic 3D Glare / Specular Sheen */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: 'inherit',
          background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.4) 0%, transparent 60%)`,
          opacity: tilt.opacity,
          pointerEvents: 'none',
          transition: 'opacity 0.3s ease',
          zIndex: 10,
        }}
      />
    </div>
  );
}
