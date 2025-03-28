interface Category {
  category_name: string;
  completion_score: number;
  current_category: string;
}

export interface CategoryData {
  data: Category[];
  current_category: string;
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
}

export interface BusinessCanvas {
  [key: string]: string;
}
