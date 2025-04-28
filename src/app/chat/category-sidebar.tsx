"use client";
import React, { useEffect, useRef, useState } from "react";
import { CategoryCard } from "./category-card";
import { useQuery } from "@tanstack/react-query";
import { CategoryData } from "@/types";
const SkeletonCard = () => (
  <div className="relative w-[120px] h-20  border border-gray-100 bg-gray-50 animate-pulse">
    <div className="absolute inset-0 flex flex-col items-center justify-center">
      <div className="w-12 h-12 mb-1 rounded-full bg-gray-200" />
      <div className="w-16 h-3 bg-gray-200 rounded" />
    </div>
  </div>
);

export const CategorySidebar = ({
  setSelectedCategory,
  isDisabled,
  chatStarted,
  token,
  caseName,
  caseId,
}: {
  setSelectedCategory: (category: string) => void;
  isDisabled: boolean;
  chatStarted: boolean;
  token: string;
  caseName: string;
  caseId: number;
}) => {
  const isInitialMount = useRef(true);
  const url = process.env.NEXT_PUBLIC_BACKEND_URL;
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState<
    string | null
  >(null);
  const {
    data: categoryData,
    isPending,
    isError,
  } = useQuery<CategoryData>({
    queryKey: ["categoryScores", caseName],
    queryFn: async () => {
      const response = await fetch(
        // Fix casename exist check
        `${url}/api/category_score/?case_id=${caseId}${
          isInitialMount.current ? "&first_question=true" : ""
        }`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch category scores");
      }

      const data = await response.json();
      return data.data;
    },
    enabled: !!caseName && !!token,
    refetchInterval: 5000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  useEffect(() => {
    if (isInitialMount.current && categoryData?.current_category) {
      setSelectedCategory(categoryData.current_category);
      setSelectedCategoryGroup(categoryData.current_category_group);
      isInitialMount.current = false;
    }
  }, [
    categoryData?.current_category,
    categoryData?.current_category_group,
    setSelectedCategory,
  ]);

  useEffect(() => {
    isInitialMount.current = true;
  }, [caseName]);

  const handleCategoryGroupClick = (categoryGroup: string) => {
    if (!isDisabled && chatStarted && categoryGroup !== selectedCategoryGroup) {
      setSelectedCategoryGroup(categoryGroup);
      const newCategory = categoryData?.category_groups[
        categoryGroup
      ].categories.reduce((prev, current) => {
        return prev.completion_score < current.completion_score
          ? prev
          : current;
      });
      setSelectedCategory(newCategory?.category_name || "");
    }
  };
  if (isPending) {
    return (
      <div className="flex flex-col w-[150px] h-screen items-center space-y-2 bg-[#E8FBFF] p-2">
        <div className="text-md text-left font-semibold text-primary py-4"></div>
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col w-[150px] h-screen items-center space-y-2 bg-[#E8FBFF] p-2">
        <div className="text-md text-left font-semibold text-primary py-4">
          Error fetching category scores
        </div>
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col min-w-[150px] h-screen space-y-2 bg-[#E8FBFF]">
      <div className="text-md text-left font-semibold text-primary py-4"></div>
      {Object.keys(categoryData?.category_groups || {}).map((categoryGroup) => (
        <CategoryCard
          key={categoryGroup}
          title={categoryGroup}
          value={
            categoryData?.category_groups[categoryGroup].category_group_score
          }
          isSelected={selectedCategoryGroup === categoryGroup}
          onClick={() => handleCategoryGroupClick(categoryGroup)}
          disabled={isDisabled || !chatStarted}
        />
      ))}
    </div>
  );
};
