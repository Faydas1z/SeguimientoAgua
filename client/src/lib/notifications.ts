// Tipo para recordatorios de agua
export interface WaterReminder {
  id: string;
  time: string; // formato HH:MM
  enabled: boolean;
  days: number[]; // 0-6 (domingo-sábado)
  label?: string;
}

// Clave para LocalStorage
const REMINDERS_STORAGE_KEY = 'hydrate_reminders';

// Comprobar si las notificaciones están soportadas
export function areNotificationsSupported(): boolean {
  return 'Notification' in window;
}

// Verificar si se tienen permisos para notificar
export function checkNotificationPermission(): string {
  if (!areNotificationsSupported()) {
    return 'denied';
  }
  return Notification.permission;
}

// Solicitar permiso para notificaciones
export async function requestNotificationPermission(): Promise<boolean> {
  if (!areNotificationsSupported()) {
    return false;
  }
  
  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (error) {
    console.error('Error al solicitar permiso de notificación:', error);
    return false;
  }
}

// Enviar una notificación
export function sendNotification(title: string, options?: NotificationOptions): void {
  if (!areNotificationsSupported() || Notification.permission !== 'granted') {
    return;
  }
  
  try {
    // Esta función envía una notificación inmediata
    new Notification(title, options);
  } catch (error) {
    console.error('Error al enviar notificación:', error);
  }
}

// Obtener todos los recordatorios
export function getReminders(): WaterReminder[] {
  try {
    const remindersJson = localStorage.getItem(REMINDERS_STORAGE_KEY);
    return remindersJson ? JSON.parse(remindersJson) : [];
  } catch (error) {
    console.error('Error al obtener recordatorios:', error);
    return [];
  }
}

// Guardar un recordatorio
export function saveReminder(reminder: WaterReminder): void {
  try {
    const reminders = getReminders();
    const existingIndex = reminders.findIndex(r => r.id === reminder.id);
    
    if (existingIndex >= 0) {
      // Actualizar existente
      reminders[existingIndex] = reminder;
    } else {
      // Agregar nuevo
      reminders.push(reminder);
    }
    
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
    scheduleNotifications(); // Reprogramar notificaciones
  } catch (error) {
    console.error('Error al guardar recordatorio:', error);
  }
}

// Eliminar un recordatorio
export function deleteReminder(id: string): void {
  try {
    const reminders = getReminders().filter(r => r.id !== id);
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
    scheduleNotifications(); // Reprogramar notificaciones
  } catch (error) {
    console.error('Error al eliminar recordatorio:', error);
  }
}

// Habilitar/Deshabilitar un recordatorio
export function toggleReminder(id: string, enabled: boolean): void {
  const reminders = getReminders();
  const reminder = reminders.find(r => r.id === id);
  
  if (reminder) {
    reminder.enabled = enabled;
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
    scheduleNotifications(); // Reprogramar notificaciones
  }
}

// Programar todas las notificaciones
export function scheduleNotifications(): void {
  // Primero limpiamos cualquier programación previa
  unscheduleAllNotifications();
  
  // Solo programamos si tenemos permisos
  if (Notification.permission !== 'granted') {
    return;
  }
  
  const reminders = getReminders().filter(r => r.enabled);
  
  reminders.forEach(reminder => {
    const [hours, minutes] = reminder.time.split(':').map(Number);
    
    // Crear la tarea para revisar si se debe mostrar la notificación
    const checkTimeAndNotify = () => {
      const now = new Date();
      const dayOfWeek = now.getDay();
      
      // Verificar si hoy es uno de los días programados
      if (reminder.days.includes(dayOfWeek)) {
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        
        // Si es la hora exacta, mostrar la notificación
        if (currentHour === hours && currentMinute === minutes) {
          sendNotification(
            reminder.label || '¡Hora de hidratarse!',
            {
              body: 'Recuerda beber agua para mantener tu meta diaria.',
              icon: '/favicon.ico',
              tag: `water-reminder-${reminder.id}`,
              requireInteraction: true
            }
          );
        }
      }
    };
    
    // Revisar cada minuto
    const intervalId = setInterval(checkTimeAndNotify, 60000);
    activeIntervals.push(intervalId as unknown as ReturnType<typeof setInterval>);
    
    // También verificamos inmediatamente por si coincide con la hora actual
    checkTimeAndNotify();
  });
}

// Almacenar los IDs de intervalos activos
const activeIntervals: ReturnType<typeof setInterval>[] = [];

// Cancelar todas las notificaciones programadas
export function unscheduleAllNotifications(): void {
  activeIntervals.forEach(id => clearInterval(id));
  activeIntervals.length = 0; // Limpia el array
}

// Inicializar el sistema de notificaciones
export function initNotifications(): void {
  // Si ya tenemos permiso, programamos las notificaciones
  if (checkNotificationPermission() === 'granted') {
    scheduleNotifications();
  }
  
  // Reprogramar notificaciones cuando la ventana obtiene el foco
  window.addEventListener('focus', () => {
    if (checkNotificationPermission() === 'granted') {
      scheduleNotifications();
    }
  });
  
  // Limpiar al perder foco para no gastar recursos
  window.addEventListener('blur', unscheduleAllNotifications);
}