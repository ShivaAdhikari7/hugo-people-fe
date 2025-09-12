"use client";
import React, { useEffect } from "react";
import { CategoryCard } from "./category-card";
import { useQuery } from "@tanstack/react-query";
import { CategoryData } from "@/types";
import axiosInstance from "@/utils/axios";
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
  selectedCategory,
  isDisabled,
  chatStarted,
  token,
  caseName,
  caseId,
  isInitialMount,
  selectedCategoryGroup,
  setSelectedCategoryGroup,
  categoryToGroup,
  setCategoryToGroup,
  setThresholdCrossed,
}: {
  setSelectedCategory: (category: string) => void;
  selectedCategory: string;
  isDisabled: boolean;
  chatStarted: boolean;
  token: string;
  caseName: string;
  caseId: number;
  isInitialMount: React.RefObject<boolean>;
  selectedCategoryGroup: string | null;
  setSelectedCategoryGroup: React.Dispatch<React.SetStateAction<string | null>>;
  categoryToGroup: Map<string, string>;
  setCategoryToGroup: React.Dispatch<React.SetStateAction<Map<string, string>>>;
  setThresholdCrossed: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const {
    data: categoryData,
    isPending,
    isError,
  } = useQuery<CategoryData>({
    queryKey: ["categoryScores", caseName],
    queryFn: async () => {
      const response = await axiosInstance.get(
        // Fix casename exist check
        `/api/category_score/?case_id=${caseId}${
          isInitialMount.current ? "&first_question=true" : ""
        }`
      );

      if (response.status !== 200) {
        throw new Error("Failed to fetch category scores");
      }

      const data = response.data as { data: CategoryData };
      return data["data"];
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
      const newMap = new Map<string, string>();
      for (const categoryGroup in categoryData?.category_groups) {
        for (const category of categoryData?.category_groups[categoryGroup]
          .categories) {
          newMap.set(category.category_name, categoryGroup);
        }
      }
      setCategoryToGroup(newMap);
      isInitialMount.current = false;
    }
  }, [
    categoryData?.current_category,
    categoryData?.current_category_group,
    setSelectedCategory,
    categoryToGroup,
    categoryData?.category_groups,
  ]);

  useEffect(() => {
    if (categoryData?.threshold_crossed) {
      setThresholdCrossed(true);
    }
  }, [categoryData?.threshold_crossed, setThresholdCrossed]);

  useEffect(() => {
    if (selectedCategory) {
      const categoryGroup = categoryToGroup.get(selectedCategory);
      setSelectedCategoryGroup(categoryGroup || null);
    }
  }, [selectedCategory, categoryToGroup]);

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
      <div className="flex flex-col w-[150px] h-[93vh] items-center space-y-2 bg-[#E8FBFF] p-2">
        <div className="text-md text-left font-semibold text-primary py-4"></div>
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col w-[150px] h-[93vh] items-center space-y-2 bg-[#E8FBFF] p-2">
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
    <div className="flex flex-col min-w-[150px] h-[93vh] space-y-2 bg-[#E8FBFF]">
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
