"use client";
import { BusinessScoreCard } from "./BusinessScoreCard";
import { HugoScore } from "@/types";
export default function BusinessScore({ hugoScore }: { hugoScore: HugoScore }) {
  // Filter out the 'general' key and create a new object with remaining entries
  const filteredScore = Object.fromEntries(
    Object.entries(hugoScore).filter(([key]) => key !== "general")
  );
  return (
    <div className="w-full">
      <h2 className="text-3xl text-title mb-6 font-bold">Hugo Report</h2>
      {Object.entries(filteredScore).map(([title, categoryData]) => (categoryData ?
        <BusinessScoreCard
          key={title}
          title={title}
          data={{
            score: categoryData.score,
            category_overview: categoryData.category_overview,
            category_summary: categoryData.category_summary,
            strengths: categoryData.strengths,
            weaknesses: categoryData.weaknesses,
            recommendations: categoryData.recommendations,
          }}
        />  : (
          <div key={title} className="text-gray-500">
            Not enough data available for {title}
          </div>
      ))) }

    </div>
  );
}


