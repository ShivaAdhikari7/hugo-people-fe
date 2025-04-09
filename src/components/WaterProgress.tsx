"use client";
import React, { useState, useEffect, useRef } from "react";

export default function WaterProgress({ progress }: { progress: number }) {
  const [animated, setAnimated] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Run animation only on first render
  useEffect(() => {
    setAnimated(true);
  }, []);

  const waterLevel = Math.min(Math.max(progress, 0), 1) * 100;

  return (
    <div className="w-full max-w-3xl mx-8 my-8">
      <div
        ref={containerRef}
        className="relative h-full bg-gray-100 rounded-lg overflow-hidden shadow-inner"
      >
        {/* Water container */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-gray-50 border border-gray-200 rounded-lg" />

        {/* Water fill animation */}
        <div
          className="absolute bottom-0 left-0 right-0 bg-primary transition-all duration-2000 ease-in-out rounded-b-lg"
          style={{
            height: animated ? `${waterLevel}%` : "0%",
            transition: "height 2s cubic-bezier(0.4, 0, 0.2, 1)",
            boxShadow: "inset 0 0 20px rgba(255, 255, 255, 0.4)",
          }}
        >
          {/* Water wave effect */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background:
                "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.3) 10px, rgba(255,255,255,0.3) 20px)",
              animation: "moveWave 12s linear infinite",
            }}
          />

          {/* Second wave effect for more realistic look */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              background:
                "repeating-linear-gradient(-45deg, transparent, transparent 10px, rgba(255,255,255,0.3) 10px, rgba(255,255,255,0.3) 20px)",
              animation: "moveWave 8s linear infinite reverse",
            }}
          />
        </div>

        {/* Measurement markers */}
        {/* <div className="absolute top-0 right-0 bottom-0 w-8 flex flex-col justify-between py-1 pr-2">
          <span className="text-xs text-gray-500">100%</span>
          <span className="text-xs text-gray-500">50%</span>
          <span className="text-xs text-gray-500">0%</span>
        </div> */}

        {/* Progress percentage */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-white drop-shadow-md z-10">
            {Math.round(waterLevel)}%
          </span>
        </div>
      </div>

      {/* Water animation keyframes */}
      <style jsx global>{`
        @keyframes moveWave {
          0% {
            background-position: 0 0;
          }
          100% {
            background-position: 50px 50px;
          }
        }
      `}</style>
    </div>
  );
}
