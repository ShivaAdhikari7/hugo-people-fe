"use client";
import React, { useEffect, useRef, useState } from "react";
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
}: {
  setSelectedCategory: (category: string) => void;
  selectedCategory: string;
  isDisabled: boolean;
  chatStarted: boolean;
  token: string;
  caseName: string;
  caseId: number;
}) => {
  const isInitialMount = useRef(true);
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState<
    string | null
  >(null);
  const [categoryToGroup, setCategoryToGroup] = useState<Map<string, string>>(
    new Map()
  );

  /*
      {
        "category_groups": {
            "Visjon og mål": {
                "categories": [
                    {
                        "category_name": "Visjon og mål",
                        "completion_score": 0.0
                    }
                ],
                "category_group_score": 0.0
            },
            "Kunde": {
                "categories": [
                    {
                        "category_name": "Kundebehov",
                        "completion_score": 75.0
                    },
                    {
                        "category_name": "Kundevekst",
                        "completion_score": 0.0
                    }
                ],
                "category_group_score": 37.5
            },
            "Produkter og tjenester": {
                "categories": [
                    {
                        "category_name": "Produkter og tjenester",
                        "completion_score": 65.0
                    }
                ],
                "category_group_score": 65.0
            },
            "Markedet": {
                "categories": [
                    {
                        "category_name": "Markedet",
                        "completion_score": 40.0
                    }
                ],
                "category_group_score": 40.0
            },
            "Team og ressurser": {
                "categories": [
                    {
                        "category_name": "Team og ressurser",
                        "completion_score": 10.0
                    }
                ],
                "category_group_score": 10.0
            },
            "Økonomi og Risiko": {
                "categories": [
                    {
                        "category_name": "Økonomi",
                        "completion_score": 35.0
                    }
                ],
                "category_group_score": 35.0
            },
            "Risiko og vekst": {
                "categories": [
                    {
                        "category_name": "Risiko og vekst",
                        "completion_score": 15.0
                    }
                ],
                "category_group_score": 15.0
            }
        },
        "current_category": "Kundevekst",
        "current_category_group": "Kunde"
    }


  */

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
    console.debug(
      "THIS WAS TRIGGERED",
      isInitialMount.current,
      categoryData?.current_category
    );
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
    isInitialMount.current = true;
  }, [caseName]);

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
