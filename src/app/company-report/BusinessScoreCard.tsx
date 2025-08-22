"use client";

import { BulletIcon } from "./icon-generator";
import ScoreCircle from "@/components/ScoreCircle";

interface BusinessScoreCardProps {
  title: string;
  hasData: boolean;
  data: {
    score: number;
    category_overview: string;
    category_summary: string;
    strengths: { [key: string]: string }[];
    weaknesses: { [key: string]: string }[];
    recommendations: string[];
  };
}
export function BusinessScoreCard({
  title,
  hasData,
  data,
}: BusinessScoreCardProps) {
  const score = data.score;

  return (
    <div className="p-6 px-0 ">
      <div className="flex items-start mb-6 space-y-4">
        <div className="flex items-start justify-center p-2 pt-0">
          <ScoreCircle score={score || 0} />
        </div>
        <div className="flex-1 pt-2 h-full">
          <h2 className="text-4xl font-bold mb-1 flex items-center gap-2">
            {title}
          </h2>
          <p className="text-muted-foreground">
            &quot;
            {data.category_overview
              ? data.category_overview
              : "Utilstrekkelig informasjon for en fullstendig vurdering."}
            &quot;
          </p>
        </div>
      </div>

      <div className="space-y-4 ">
        <div>
          <h3 className="font-semibold text-lg mb-2">Sammendrag</h3>
          {hasData ? (
            <p className="text-muted-foreground">{data.category_summary}</p>
          ) : (
            <p>Ikke nok data oppgitt ennå for å kunne evaluere {title}</p>
          )}
        </div>
        {hasData && (
          <>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg mb-4">Styrker</h3>
                <ul className="space-y-3">
                  {data.strengths.map((strength, index) => (
                    <li
                      key={index}
                      className="flex gap-2 items-start min-h-[24px]"
                    >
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
                    <li
                      key={index}
                      className="flex gap-2 items-start min-h-[24px]"
                    >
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
                  <li
                    key={index}
                    className="flex gap-2 items-start min-h-[24px]"
                  >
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
          </>
        )}
      </div>
      <div className="h-[2px] bg-gray-200 my-8" />
    </div>
  );
}
