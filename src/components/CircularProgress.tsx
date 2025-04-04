export default function CircularProgress({ progress }: { progress: number }) {
  return (
    <div className="flex items-center justify-center h-full scale-90">
      <div className="relative w-[200px] h-[200px]">
        <svg
          className="absolute top-0 left-0 w-full h-full transform -rotate-90"
          viewBox="0 0 100 100"
        >
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke="#e5e7eb"
            strokeWidth="8"
          />

          {/* Progress circle with animation */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke="hsl(var(--primary))"
            strokeWidth="8"
            strokeDasharray="251.2"
            strokeDashoffset={251.2 * (1 - progress)}
            className="transition-all duration-1000 ease-out"
            style={{
              animation: "progress-animation 1.5s ease-out forwards",
            }}
          />

          {/* Shadow effect for depth */}
          <filter id="shadow">
            <feDropShadow dx="0" dy="0" stdDeviation="3" floodOpacity="0.3" />
          </filter>

          {/* Gradient definition */}
          <defs>
            <linearGradient
              id="progress-gradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--secondary))" />
            </linearGradient>

            {/* Animation for the progress circle */}
            <style>
              {`
                @keyframes progress-animation {
                  0% { stroke-dashoffset: 251.2; }
                  100% { stroke-dashoffset: ${251.2 * (1 - progress)}; }
                }
                
                @keyframes count-up {
                  0% { opacity: 0; transform: translateY(10px); }
                  20% { opacity: 1; transform: translateY(0); }
                  100% { opacity: 1; }
                }
                
                @keyframes pulse {
                  0%, 100% { transform: scale(1); }
                  50% { transform: scale(1.05); }
                }
              `}
            </style>
          </defs>
        </svg>

        {/* Percentage display with animation */}
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-4xl font-bold text-primary"
          style={{
            animation:
              "count-up 1.5s ease-out forwards, pulse 2s ease-in-out infinite",
          }}
        >
          {Math.round(progress * 100)}%
        </div>
      </div>
    </div>
  );
}
