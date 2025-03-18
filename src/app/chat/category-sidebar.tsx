"use client";
import React, { useEffect, useRef } from "react";
import { CategoryCard } from "./category-card";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";

const SkeletonCard = () => (
  <div className="relative w-[120px] h-20  border border-gray-100 bg-gray-50 animate-pulse">
    <div className="absolute inset-0 flex flex-col items-center justify-center">
      <div className="w-12 h-12 mb-1 rounded-full bg-gray-200" />
      <div className="w-16 h-3 bg-gray-200 rounded" />
    </div>
  </div>
);

export const CategorySidebar = ({
  selectedCategory,
  setSelectedCategory,
  isDisabled,
  chatStarted,
}: {
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  isDisabled: boolean;
  chatStarted: boolean;
}) => {
  const isInitialMount = useRef(true);
  const url = process.env.NEXT_PUBLIC_BACKEND_URL;
  const caseName = Cookies.get("ongoingUseCase");
  const token = Cookies.get("inputToken");

  const {
    data: categoryData,
    isPending,
    isError,
  } = useQuery<CategoryData>({
    queryKey: ["categoryScores", caseName],
    queryFn: async () => {
      const response = await fetch(
      // Fix casename exist check
        `${url}/api/category_score/?case_name=${encodeURIComponent(caseName!)}${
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
      isInitialMount.current = false;
    }
  }, [categoryData?.current_category, setSelectedCategory]);

  useEffect(() => {
    isInitialMount.current = true;
  }, [caseName]);

  const handleCategoryClick = (categoryName: string) => {
    if (!isDisabled && chatStarted && categoryName !== selectedCategory) {
      setSelectedCategory(categoryName);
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
      {categoryData?.data?.map((category) => (
        <CategoryCard
          key={category.category_name}
          title={category.category_name}
          value={category.completion_score}
          isSelected={selectedCategory === category.category_name}
          onClick={() => handleCategoryClick(category.category_name)}
          disabled={isDisabled || !chatStarted}
        />
      ))}
    </div>
  );
};
