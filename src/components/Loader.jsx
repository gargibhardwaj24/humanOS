import { useState, useEffect } from "react";

export default function Loader({ onComplete }) {
  const [phase, setPhase] = useState("drawing");

  useEffect(() => {
    const drawTimer = setTimeout(() => setPhase("filling"), 2400);
    const fillTimer = setTimeout(() => setPhase("done"), 3400);
    const exitTimer = setTimeout(() => onComplete && onComplete(), 3900);

    return () => {
      clearTimeout(drawTimer);
      clearTimeout(fillTimer);
      clearTimeout(exitTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`loader-overlay ${phase === "done" ? "loader-exit" : ""}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #f8fafc 0%, #f0f8e3 50%, #e4f1cd 100%)",
      }}
    >
      <svg
        viewBox="0 0 200 260"
        width="160"
        height="210"
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: "visible" }}
      >
        {/* Outer teardrop / leaf shape */}
        <path
          className="logo-path teardrop"
          d="M100 12
             C100 12, 48 65, 48 120
             C48 150, 65 185, 100 185
             C135 185, 152 150, 152 120
             C152 65, 100 12, 100 12Z"
          fill="none"
          stroke="#1a5c5c"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* h - vertical stem */}
        <path
          className="logo-path h-stem"
          d="M78 165 L78 85"
          fill="none"
          stroke="#1a5c5c"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* h - curve part */}
        <path
          className="logo-path h-curve"
          d="M78 120 C78 100, 105 95, 105 115"
          fill="none"
          stroke="#1a5c5c"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Vine / sprout - the lime green S-curve going up into a leaf tip */}
        <path
          className="logo-path vine"
          d="M105 155
             C105 140, 88 130, 88 115
             C88 100, 105 95, 105 80
             C105 65, 95 50, 105 38"
          fill="none"
          stroke="#9abb2c"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Small leaf at vine top */}
        <path
          className="logo-path leaf-tip"
          d="M105 38 C110 32, 118 38, 112 48 C108 42, 105 38, 105 38Z"
          fill="none"
          stroke="#9abb2c"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* o - circle */}
        <circle
          className="logo-path o-circle"
          cx="122"
          cy="148"
          r="18"
          fill="none"
          stroke="#1a5c5c"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* "humanOS" text */}
        <text
          className={`logo-text ${phase !== "drawing" ? "text-visible" : ""}`}
          x="100"
          y="228"
          textAnchor="middle"
          fontFamily="'Inter', 'Segoe UI', sans-serif"
          fontSize="28"
          fontWeight="600"
          letterSpacing="1"
          fill="#1a5c5c"
        >
          humanOS
        </text>
      </svg>

      {/* Subtle "loading" indicator */}
      <div className={`loader-bar-container ${phase !== "drawing" ? "bar-visible" : ""}`}>
        <div className="loader-bar" />
      </div>

      <style>{`
        @keyframes drawStroke {
          to { stroke-dashoffset: 0; }
        }

        @keyframes fadeInText {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @keyframes loaderExit {
          from { opacity: 1; transform: scale(1); }
          to   { opacity: 0; transform: scale(1.05); }
        }

        @keyframes shimmer {
          0%   { left: -100%; }
          100% { left: 200%; }
        }

        @keyframes barGrow {
          from { width: 0%; }
          to   { width: 100%; }
        }

        .loader-overlay {
          animation: none;
        }

        .loader-exit {
          animation: loaderExit 0.5s ease-in-out forwards;
          pointer-events: none;
        }

        .logo-path {
          stroke-dasharray: 600;
          stroke-dashoffset: 600;
        }

        .teardrop {
          stroke-dasharray: 500;
          stroke-dashoffset: 500;
          animation: drawStroke 1.2s cubic-bezier(0.65, 0, 0.35, 1) 0.1s forwards;
        }

        .h-stem {
          stroke-dasharray: 100;
          stroke-dashoffset: 100;
          animation: drawStroke 0.6s cubic-bezier(0.65, 0, 0.35, 1) 0.5s forwards;
        }

        .h-curve {
          stroke-dasharray: 80;
          stroke-dashoffset: 80;
          animation: drawStroke 0.5s cubic-bezier(0.65, 0, 0.35, 1) 0.8s forwards;
        }

        .vine {
          stroke-dasharray: 250;
          stroke-dashoffset: 250;
          animation: drawStroke 1s cubic-bezier(0.65, 0, 0.35, 1) 1s forwards;
        }

        .leaf-tip {
          stroke-dasharray: 80;
          stroke-dashoffset: 80;
          animation: drawStroke 0.4s cubic-bezier(0.65, 0, 0.35, 1) 1.6s forwards;
        }

        .o-circle {
          stroke-dasharray: 120;
          stroke-dashoffset: 120;
          animation: drawStroke 0.7s cubic-bezier(0.65, 0, 0.35, 1) 1.2s forwards;
        }

        .logo-text {
          opacity: 0;
          transition: opacity 0.6s ease, transform 0.6s ease;
        }

        .logo-text.text-visible {
          animation: fadeInText 0.6s ease forwards;
        }

        .loader-bar-container {
          width: 120px;
          height: 3px;
          border-radius: 3px;
          background: rgba(26, 92, 92, 0.1);
          margin-top: 32px;
          overflow: hidden;
          opacity: 0;
          transition: opacity 0.4s ease;
        }

        .loader-bar-container.bar-visible {
          opacity: 1;
        }

        .loader-bar {
          height: 100%;
          border-radius: 3px;
          background: linear-gradient(90deg, #1a5c5c, #9abb2c);
          animation: barGrow 1s cubic-bezier(0.4, 0, 0.2, 1) 2.5s forwards;
          width: 0%;
        }
      `}</style>
    </div>
  );
}
