import { UserData, WaterEntry } from './types';
import { checkAndResetDailyProgress } from './calculations';

const USER_DATA_KEY = 'hydrate_user_data';

// Get user data from local storage
export function getUserData(): UserData | null {
  const data = localStorage.getItem(USER_DATA_KEY);
  if (!data) return null;
  
  try {
    const userData = JSON.parse(data) as UserData;
    
    // Check if it's a new day, reset progress if needed
    if (checkAndResetDailyProgress(userData.lastUpdate)) {
      // Create a history entry for yesterday if there was progress
      if (userData.dailyProgress > 0) {
        const yesterday = new Date(userData.lastUpdate);
        
        // Only add to history if there was consumption
        userData.history.unshift({
          date: userData.lastUpdate,
          totalAmount: userData.dailyProgress,
          entries: userData.todayEntries || [],
          target: userData.dailyGoal,
        });
        
        // Keep only last 100 history entries
        if (userData.history.length > 100) {
          userData.history = userData.history.slice(0, 100);
        }
      }
      
      // Reset today's progress
      userData.dailyProgress = 0;
      userData.todayEntries = [];
      userData.lastUpdate = new Date().toISOString().split('T')[0];
      
      // Save the updated data
      saveUserData(userData);
    }
    
    return userData;
  } catch (error) {
    console.error('Error parsing user data', error);
    return null;
  }
}

// Save user data to local storage
export function saveUserData(userData: UserData): void {
  userData.lastUpdate = userData.lastUpdate || new Date().toISOString().split('T')[0];
  userData.todayEntries = userData.todayEntries || [];
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
}

// Add a water entry and update user data
export function addWaterEntry(amount: number): void {
  const userData = getUserData();
  if (!userData) return;
  
  const entry: WaterEntry = {
    amount,
    timestamp: new Date().toISOString(),
  };
  
  // Update daily progress (convert ml to L)
  userData.dailyProgress += amount / 1000;
  
  // Add to today's entries
  userData.todayEntries = userData.todayEntries || [];
  userData.todayEntries.unshift(entry);
  
  // Save updated data
  saveUserData(userData);
}

// Update user profile
export function updateUserProfile(
  name: string,
  weight: number,
  gender: 'male' | 'female',
  activity: 'sedentary' | 'light' | 'active' | 'very_active',
  newDailyGoal: number
): void {
  const userData = getUserData();
  if (!userData) return;
  
  userData.name = name;
  userData.weight = weight;
  userData.gender = gender;
  userData.activity = activity;
  userData.dailyGoal = newDailyGoal;
  
  saveUserData(userData);
}

// Get weekly data for history chart
export function getWeeklyData() {
  const userData = getUserData();
  if (!userData) return [];
  
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ...
  const weekStart = new Date(today);
  
  // Adjust to get Monday as start of week
  weekStart.setDate(today.getDate() - ((dayOfWeek || 7) - 1));
  
  const result = [];
  const dayLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  
  // Create array for the week
  for (let i = 0; i < 7; i++) {
    const currentDate = new Date(weekStart);
    currentDate.setDate(weekStart.getDate() + i);
    const dateStr = currentDate.toISOString().split('T')[0];
    
    // Find entry in history or use today's progress
    let amount = 0;
    if (dateStr === userData.lastUpdate) {
      amount = userData.dailyProgress;
    } else {
      const historyEntry = userData.history.find(entry => entry.date === dateStr);
      amount = historyEntry ? historyEntry.totalAmount : 0;
    }
    
    // Ensure percentage is properly calculated - avoid division by zero
    let percentage = 0;
    if (userData.dailyGoal && userData.dailyGoal > 0) {
      percentage = Math.round((amount / userData.dailyGoal) * 100);
    }
    
    result.push({
      day: dayLabels[i],
      date: dateStr,
      amount,
      percentage,
      isToday: dateStr === userData.lastUpdate,
      isFuture: new Date(dateStr) > today
    });
  }
  
  // Asegurar que hay al menos un elemento para evitar errores al renderizar
  if (result.length === 0) {
    // Si no hay datos, crear una semana con valores por defecto
    for (let i = 0; i < 7; i++) {
      result.push({
        day: dayLabels[i],
        date: new Date().toISOString().split('T')[0],
        amount: 0,
        percentage: 0,
        isToday: i === 0,
        isFuture: i > 0
      });
    }
  }
  
  return result;
}

// Get monthly data for history chart
export function getMonthlyData() {
  const userData = getUserData();
  if (!userData) return [];
  
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
  // Get number of days in the current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  
  const result = [];
  
  // Create array for each day of the month
  for (let i = 1; i <= daysInMonth; i++) {
    const currentDate = new Date(currentYear, currentMonth, i);
    const dateStr = currentDate.toISOString().split('T')[0];
    
    // Find entry in history or use today's progress
    let amount = 0;
    if (dateStr === userData.lastUpdate) {
      amount = userData.dailyProgress;
    } else {
      const historyEntry = userData.history.find(entry => entry.date === dateStr);
      amount = historyEntry ? historyEntry.totalAmount : 0;
    }
    
    // Ensure percentage is properly calculated - avoid division by zero
    let percentage = 0;
    if (userData.dailyGoal && userData.dailyGoal > 0) {
      percentage = amount / userData.dailyGoal;
    }
    
    result.push({
      day: i,
      date: dateStr,
      amount,
      percentage,
      intensity: percentage > 0 ? Math.min(Math.round(percentage * 10) / 10, 1.5) : 0,
      isToday: dateStr === userData.lastUpdate,
      isFuture: new Date(dateStr) > today
    });
  }
  
  // Si no hay datos reales, añadimos un ejemplo para el día actual
  if (result.every(d => d.intensity === 0)) {
    const todayIndex = result.findIndex(d => d.isToday);
    if (todayIndex !== -1) {
      result[todayIndex].intensity = 0.7;
      result[todayIndex].percentage = 0.7;
      result[todayIndex].amount = userData.dailyGoal ? userData.dailyGoal * 0.7 : 2;
    }
  }
  
  return result;
}

// Get yearly data for history chart
export function getYearlyData() {
  const userData = getUserData();
  if (!userData) return [];
  
  const today = new Date();
  const currentYear = today.getFullYear();
  
  const result = [];
  const monthLabels = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  
  // Create array for each month
  for (let month = 0; month < 12; month++) {
    const monthData: {
      month: string;
      totalAmount: number;
      daysWithData: number;
      isCurrentMonth: boolean;
      isFuture: boolean;
      average?: number;
      percentage?: number;
    } = {
      month: monthLabels[month],
      totalAmount: 0,
      daysWithData: 0,
      isCurrentMonth: month === today.getMonth(),
      isFuture: month > today.getMonth()
    };
    
    // Get start and end dates for the month
    const startDate = new Date(currentYear, month, 1);
    const endDate = new Date(currentYear, month + 1, 0);
    
    // Calculate date strings for comparison
    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];
    
    // Add up all history entries for this month
    userData.history.forEach(entry => {
      if (entry.date >= startDateStr && entry.date <= endDateStr) {
        monthData.totalAmount += entry.totalAmount;
        monthData.daysWithData++;
      }
    });
    
    // Add current day's progress if this is the current month
    if (monthData.isCurrentMonth) {
      monthData.totalAmount += userData.dailyProgress;
      monthData.daysWithData++;
    }
    
    // Calculate average per day (if there's data)
    monthData.average = monthData.daysWithData > 0 
      ? monthData.totalAmount / monthData.daysWithData 
      : 0;
    
    // Calculate percentage relative to the goal
    monthData.percentage = userData.dailyGoal && monthData.average > 0 
      ? (monthData.average / userData.dailyGoal) 
      : 0;
    
    result.push(monthData);
  }
  
  // Aseguramos que haya algún dato para mostrar
  if (result.every(m => m.percentage === 0)) {
    // Si no hay datos reales, añadimos algunos datos de ejemplo para el mes actual
    const currentMonth = today.getMonth();
    if (result[currentMonth]) {
      result[currentMonth].percentage = 0.5; // 50% como ejemplo
    }
  }
  
  return result;
}

// Get recent history entries
export function getRecentHistory(limit = 10) {
  const userData = getUserData();
  if (!userData) return [];
  
  // Create a copy of history to avoid mutation
  const history = [...(userData.history || [])];
  
  // Add today's data if there's progress
  if (userData.dailyProgress > 0) {
    history.unshift({
      date: userData.lastUpdate,
      totalAmount: userData.dailyProgress,
      entries: userData.todayEntries || [],
      target: userData.dailyGoal
    });
  }
  
  // Return limited history
  return history.slice(0, limit).map(entry => ({
    ...entry,
    isToday: entry.date === userData.lastUpdate,
    percentage: Math.round((entry.totalAmount / entry.target) * 100)
  }));
}

// Reset water intake data but keep profile information
export function resetWaterData(): void {
  const userData = getUserData();
  if (!userData) return;
  
  // Keep user profile info but reset hydration data
  userData.dailyProgress = 0;
  userData.todayEntries = [];
  userData.history = [];
  userData.lastUpdate = new Date().toISOString().split('T')[0];
  
  saveUserData(userData);
}
