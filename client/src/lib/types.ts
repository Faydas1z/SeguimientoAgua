export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'active' | 'very_active';

export interface WaterEntry {
  amount: number;
  timestamp: string;
}

export interface DailyHistory {
  date: string;
  totalAmount: number;
  entries: WaterEntry[];
  target: number;
}

export interface UserData {
  name: string;
  weight: number;
  gender: Gender;
  activity: ActivityLevel;
  dailyGoal: number;
  dailyProgress: number;
  history: DailyHistory[];
  lastUpdate: string;
  todayEntries?: WaterEntry[];
}
