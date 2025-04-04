"use client";

import { BulletIcon } from "./icon-generator";

const ScoreCircle = ({
  score,
  size = 100,
}: {
  score: number;
  size?: number;
}) => {
  // Color opacity based on score
  const getColor = (score: number) => {
    const primaryColor = "107, 147, 158"; // Your primary RGB color
    if (score < 40) return `rgba(${primaryColor}, 0.7)`;
    if (score < 60) return `rgba(${primaryColor}, 0.8)`;
    if (score < 70) return `rgba(${primaryColor}, 0.9)`;
    return `rgba(${primaryColor}, 1)`;
  };

  return (
    <div className="relative inline-flex items-center justify-center">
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
};

interface BusinessScoreCardProps {
  title: string;
  data: {
    score: number;
    category_overview: string;
    category_summary: string;
    strengths: { [key: string]: string }[];
    weaknesses: { [key: string]: string }[];
    recommendations: string[];
  };
}
export function BusinessScoreCard({ title, data }: BusinessScoreCardProps) {
  const score = data.score;

  return (
    <div className="p-6 px-0 ">
      <div className="flex items-start mb-6 space-y-4">
        <div className="flex items-start justify-center p-2 pt-0">
          <ScoreCircle score={score} />
        </div>
        <div className="flex-1 pt-2">
          <h2 className="text-4xl font-bold mb-1 flex items-center gap-2">
            {title}
          </h2>
          <p className="text-muted-foreground">
            &quot;{data.category_overview}&quot;
          </p>
        </div>
      </div>

      <div className="space-y-4 ">
        <div>
          <h3 className="font-semibold text-lg mb-2">Sammendrag</h3>
          <p className="text-muted-foreground">{data.category_summary}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-semibold text-lg mb-4">Styrker</h3>
            <ul className="space-y-3">
              {data.strengths.map((strength, index) => (
                <li key={index} className="flex gap-2 items-start min-h-[24px]">
                  <BulletIcon type="strength" size={24} />
                  <span className="flex-1 leading-6">
                    <span className="font-extrabold">
                      {Object.keys(strength)[0]}:{" "}
                    </span>
                    {Object.values(strength)[0]}
                  </span>
                </li>
              ))}
              {data.strengths.length === 0 && (
                <li className="text-muted-foreground min-h-[24px] flex items-center italic">
                  Ingen styrker identifisert
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-4">Svakheter</h3>
            <ul className="space-y-3">
              {data.weaknesses.map((weakness, index) => (
                <li key={index} className="flex gap-2 items-start min-h-[24px]">
                  <BulletIcon type="weakness" size={24} />
                  <span className="flex-1 leading-6">
                    <span className="font-extrabold">
                      {Object.keys(weakness)[0]}:{" "}
                    </span>
                    {Object.values(weakness)[0]}
                  </span>
                </li>
              ))}
              {data.weaknesses.length === 0 && (
                <li className="text-muted-foreground min-h-[24px] flex items-center italic">
                  Ingen svakheter identifisert
                </li>
              )}
            </ul>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-4">Anbefalinger</h3>
          <ul className="space-y-3">
            {data.recommendations.map((recommendation, index) => (
              <li key={index} className="flex gap-2 items-start min-h-[24px]">
                <BulletIcon type="recommendation" size={24} />
                <span className="flex-1 leading-6">
                  {recommendation
                    .replace("**", "")
                    .replace("**", "")
                    .replace("[", "")
                    .replace("]", "")}
                </span>
              </li>
            ))}
            {data.recommendations.length === 0 && (
              <li className="text-muted-foreground min-h-[24px] flex items-center italic">
                Ingen anbefalinger identifisert
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="h-[2px] bg-gray-200 my-8" />
    </div>
  );
}
