
export interface FoodItem {
  itemName: string;
  quantity: string;
  protein: number;
  calories: number;
  pesScore: number; // Protein Efficiency Score per item (1-10)
}

export interface MealRecord {
  id: string;
  timestamp: number;
  items: FoodItem[];
  totalProtein: number;
  imageUrl?: string;
  pesScore: number; // Overall Protein Efficiency Score for the meal
  recommendation?: string;
}

export interface DailyStats {
  target: number;
  consumed: number;
  meals: MealRecord[];
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
