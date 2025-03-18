"use client";
import React from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../components/ui/tooltip";

const RadialProgress = ({
  progress,
  size = 48,
  strokeWidth = 6,
  isSelected,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
  isSelected: boolean;
}) => {
  // const normalizedProgress =
  //   progress === 0 ? 0 : Math.min(100, Math.ceil(progress / 20) * 20);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90 relative">
      <circle
        className={cn(!isSelected ? "text-white" : "text-gray-100")}
        strokeWidth={strokeWidth}
        stroke="currentColor"
        fill="transparent"
        r={radius}
        cx={size / 2}
        cy={size / 2}
      />
      <circle
        className="transition-all duration-300 ease-in-out"
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        stroke="rgb(107, 147, 158)"
        fill="transparent"
        r={radius}
        cx={size / 2}
        cy={size / 2}
      />
    </svg>
  );
};

export const CategoryCard = ({
  title,
  value,
  isSelected,
  onClick,
  disabled,
}: {
  title: string;
  value: number;
  isSelected: boolean;
  onClick: () => void;
  disabled?: boolean;
}) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onClick}
            disabled={disabled}
            className={cn(
              "relative w-full h-20 transition-all duration-200",
              isSelected
                ? "border-gray-200 bg-white"
                : "border-gray-100 bg-transparent",
              disabled && "pointer-events-none cursor-not-allowed"
            )}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="w-12 h-12 mb-1 pointer-events-none">
                <RadialProgress progress={value} isSelected={isSelected} />
              </div>
              <span
                className={cn(
                  "text-xs font-medium truncate w-full text-center px-1",
                  isSelected ? "text-gray-700" : "text-gray-500"
                )}
              >
                {title}
              </span>
            </div>
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">{title}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

// Example usage:
// <CategoryCard
//   title="Syn"
//   value={75}
//   isSelected={false}
//   onClick={() => handleClick('syn')}
// />
