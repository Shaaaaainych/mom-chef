export interface Ingredient {
  name: string;
  gross1: string;
  net1: string;
  gross10: string;
  net10: string;
}

export interface TechCard {
  dishName: string;
  category: string;
  ingredients: Ingredient[];
  yield1: string; // Output weight for 1 portion
  yield10: string; // Output weight for 10 portions
  process: string[]; // Cooking steps
  requirements: {
    appearance: string;
    tasteAndSmell: string;
    consistency: string;
  };
  storage: string;
}

export interface TestQuestion {
  questionNumber: string;
  questionText: string;
  correctAnswer: string; // e.g., "А", "Б", "В", "Г"
  explanation: string; // Brief reason why
}

export interface HomeworkSolution {
  techCard?: TechCard;
  testAnswers?: TestQuestion[];
}