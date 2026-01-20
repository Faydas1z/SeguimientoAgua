import { Gender, ActivityLevel } from './types';

// Calculate daily water intake based on user data
export function calculateWaterIntake(
  weight: number, 
  gender: Gender, 
  activity: ActivityLevel
): number {
  // Basic calculation: weight in kg * 0.033 = water in liters
  let waterAmount = weight * 0.033;
  
  // Adjust based on gender
  if (gender === 'male') {
    waterAmount *= 1.1;
  }
  
  // Adjust based on activity level
  switch (activity) {
    case 'sedentary':
      break; // No adjustment
    case 'light':
      waterAmount *= 1.1;
      break;
    case 'active':
      waterAmount *= 1.2;
      break;
    case 'very_active':
      waterAmount *= 1.4;
      break;
  }
  
  // Round to 1 decimal place
  return Math.round(waterAmount * 10) / 10;
}

// Reset daily progress if it's a new day
export function checkAndResetDailyProgress(lastUpdate: string): boolean {
  const today = new Date().toISOString().split('T')[0];
  return today !== lastUpdate;
}
