import React, { useEffect, useRef } from 'react';

const SVG_NS = 'http://www.w3.org/2000/svg';

const CONFIG = {
  particleCount: 24,
  trailSpan: 0.29,
  durationMs: 4600,
  rotationDurationMs: 28000,
  pulseDurationMs: 4100,
  strokeWidth: 4.4,
  spiralR: 4,
  spiralr: 1,
  spirald: 2.2,
  spiralScale: 2.75,
  spiralBreath: 0.25,
};

function getPoint(progress, detailScale) {
  const t = progress * Math.PI * 2;
  const d = CONFIG.spirald + detailScale * 0.25;
  const diff = CONFIG.spiralR - CONFIG.spiralr;
  const baseX = diff * Math.cos(t) + d * Math.cos((diff / CONFIG.spiralr) * t);
  const baseY = diff * Math.sin(t) - d * Math.sin((diff / CONFIG.spiralr) * t);
  const scale = CONFIG.spiralScale + detailScale * CONFIG.spiralBreath;
  return { x: 50 + baseX * scale, y: 50 + baseY * scale };
}

function normalizeProgress(p) {
  return ((p % 1) + 1) % 1;
}

function getDetailScale(time) {
  const pulse = (time % CONFIG.pulseDurationMs) / CONFIG.pulseDurationMs;
  return 0.52 + ((Math.sin(pulse * Math.PI * 2 + 0.55) + 1) / 2) * 0.48;
}

function getRotation(time) {
  return -((time % CONFIG.rotationDurationMs) / CONFIG.rotationDurationMs) * 360;
}

function buildPath(detailScale, steps = 480) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const pt = getPoint(i / steps, detailScale);
    return `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`;
  }).join(' ');
}

export default function MathLoader({ text = 'Loading...' }) {
  const groupRef = useRef(null);
  const pathRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    const group = groupRef.current;
    const path = pathRef.current;
    if (!group || !path) return;

    // Create particle circles
    const circles = [];
    for (let i = 0; i < CONFIG.particleCount; i++) {
      const circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('fill', 'currentColor');
      group.appendChild(circle);
      circles.push(circle);
    }
    particlesRef.current = circles;
    startRef.current = performance.now();

    function render(now) {
      const time = now - startRef.current;
      const progress = (time % CONFIG.durationMs) / CONFIG.durationMs;
      const detailScale = getDetailScale(time);

      group.setAttribute('transform', `rotate(${getRotation(time)} 50 50)`);
      path.setAttribute('d', buildPath(detailScale));

      circles.forEach((node, index) => {
        const tailOffset = index / (CONFIG.particleCount - 1);
        const pt = getPoint(normalizeProgress(progress - tailOffset * CONFIG.trailSpan), detailScale);
        const fade = Math.pow(1 - tailOffset, 0.56);
        node.setAttribute('cx', pt.x.toFixed(2));
        node.setAttribute('cy', pt.y.toFixed(2));
        node.setAttribute('r', (0.9 + fade * 2.7).toFixed(2));
        node.setAttribute('opacity', (0.04 + fade * 0.96).toFixed(3));
      });

      rafRef.current = requestAnimationFrame(render);
    }

    rafRef.current = requestAnimationFrame(render);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      circles.forEach(c => c.remove());
    };
  }, []);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: 20, padding: '32px 24px'
    }}>
      <div style={{ width: 120, height: 120 }}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          style={{ width: '100%', height: '100%', overflow: 'visible', color: '#5c8a1a' }}
        >
          <g ref={groupRef}>
            <path
              ref={pathRef}
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={CONFIG.strokeWidth}
              opacity="0.12"
            />
          </g>
        </svg>
      </div>
      {text && (
        <span style={{
          fontSize: 14, fontWeight: 600, color: '#3d5a0f',
          letterSpacing: '0.02em',
          animation: 'mathLoaderPulse 1.8s ease-in-out infinite'
        }}>
          {text}
        </span>
      )}
      <style>{`
        @keyframes mathLoaderPulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
