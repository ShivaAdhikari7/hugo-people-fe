export default function ScoreCircle({
  score,
  size = 100,
  scale = 1,
}: {
  score: number;
  size?: number;
  scale?: number;
}) {
  // Color opacity based on score
  const getColor = (score: number) => {
    const primaryColor = "107, 147, 158"; // Your primary RGB color
    if (score < 40) return `rgba(${primaryColor}, 0.7)`;
    if (score < 60) return `rgba(${primaryColor}, 0.8)`;
    if (score < 70) return `rgba(${primaryColor}, 0.9)`;
    return `rgba(${primaryColor}, 1)`;
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center scale-${
        scale * 100
      }`}
    >
      <svg width={size} height={size}>
        <circle
          className="transition-all duration-300 ease-in-out"
          r={size / 2 - 4}
          cx={size / 2}
          cy={size / 2}
          fill={getColor(score)}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center flex-col gap-0">
        <div className="flex items-center justify-center flex-col gap-0 relative">
          <span className="flex flex-col items-center text-3xl gap-[1px] font-bold text-[#FFF] print:text-[#FFF] [print-color-adjust:exact] -webkit-print-color-adjust:exact">
            <span className="text-3xl m-0 leading-none">{score}</span>
            <span className="text-[13px] m-0 text-white font-light tracking-[-0.5px] leading-none">
              av 100
            </span>
          </span>
        </div>
      </div>
    </div>

    // <div className="relative inline-flex items-center justify-center">
    //   <svg width={size} height={size}>
    //     <circle
    //       className="transition-all duration-300 ease-in-out"
    //       r={size / 2 - 4}
    //       cx={size / 2}
    //       cy={size / 2}
    //       fill={getColor(score)}
    //     />
    //   </svg>
    //   <div className="absolute inset-0 flex items-center justify-center flex-col gap-0">
    //     <div className="flex items-center justify-center flex-col gap-0 relative">
    //       <span className="flex items-center text-3xl gap-[2px] font-bold text-[#FFF] print:text-[#FFF] [print-color-adjust:exact] -webkit-print-color-adjust:exact">
    //         {score} <span className="text-[14px] text-muted-foreground">/</span>
    //       </span>
    //       <span className=" text-sm text-gray-700 pr-1 opacity-0">100</span>
    //       <span className=" text-[15px] text-muted-foreground pr-2 absolute top-8">
    //         100
    //       </span>
    //     </div>
    //   </div>
    // </div>
  );
}
