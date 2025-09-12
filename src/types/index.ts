interface Category {
  category_name: string;
  completion_score: number;
}

export interface CategoryData {
  current_category: string;
  current_category_group: string;
  category_groups: {
    [key: string]: {
      categories: Category[];
      category_group_score: number;
    };
  };
  threshold_crossed: boolean;
}

export type HugoScore = {
  [key: string]: {
    score: number;
    category_overview: string;
    category_summary: string;
    strengths: { [key: string]: string }[];
    weaknesses: { [key: string]: string }[];
    recommendations: string[];
  };
} & GeneralScore;

export interface GeneralScore {
  general: {
    general_score: string;
    general_analysis: string;
  };
}
export interface ReportResultType {
  data: {
    hugo_score: HugoScore;
  };
  success: string;
}

export interface BusinessCanvas {
  [key: string]: string[];
}

export type BusinessCanvasType = {
  data: {
    business_canvas: BusinessCanvas;
  };
  success: string;
};
