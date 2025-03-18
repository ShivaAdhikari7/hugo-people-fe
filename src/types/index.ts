interface Category {
    category_name: string; 
    completion_score: number;
    current_category: string;
}

interface CategoryData{
    data: Category[];
    current_category: string;
}
