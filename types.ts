export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  isError?: boolean;
}

export interface UserContext {
  groupSize: number;
  occasion: string; // e.g., 'Daily', 'Date', 'MT/Trip', 'Business'
  eatingType: 'delivery' | 'dine-in' | 'cook';
  dietaryNotes: string;
}

export const OCCASIONS = [
  { value: 'daily', label: '일상/한끼' },
  { value: 'date', label: '데이트/소개팅' },
  { value: 'mt', label: 'MT/단체여행' },
  { value: 'hishik', label: '회식/모임' },
  { value: 'brunch', label: '브런치/카페' },
  { value: 'diet', label: '다이어트/건강' },
];

export const EATING_TYPES = [
  { value: 'delivery', label: '배달' },
  { value: 'dine-in', label: '방문 식사' },
  { value: 'cook', label: '직접 요리' },
];