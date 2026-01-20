import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Bell, Trash2, Clock } from "lucide-react";
import { 
  getReminders, 
  toggleReminder, 
  deleteReminder, 
  WaterReminder, 
  requestNotificationPermission,
  areNotificationsSupported
} from "@/lib/notifications";
import { ReminderModal } from "@/components/ui/reminder-modal";
import { useToast } from "@/hooks/use-toast";

// Convierte el formato de 24 horas a 12 horas (am/pm)
function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12;
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
}

// Lista los días de la semana
const DAYS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

export function RemindersList() {
  const [reminders, setReminders] = useState<WaterReminder[]>([]);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<WaterReminder | undefined>();
  const [notificationsAvailable, setNotificationsAvailable] = useState(false);
  const { toast } = useToast();

  const loadReminders = () => {
    setReminders(getReminders());
  };

  useEffect(() => {
    loadReminders();
    setNotificationsAvailable(areNotificationsSupported());
  }, []);

  const handleToggleReminder = (id: string, enabled: boolean) => {
    toggleReminder(id, enabled);
    loadReminders();
  };

  const handleDeleteReminder = (id: string) => {
    deleteReminder(id);
    loadReminders();
    toast({
      title: "Recordatorio eliminado",
      description: "El recordatorio ha sido eliminado correctamente",
    });
  };

  const handleAddReminder = () => {
    setEditingReminder(undefined);
    if (!notificationsAvailable) {
      toast({
        title: "Notificaciones no soportadas",
        description: "Tu navegador no soporta notificaciones",
        variant: "destructive",
      });
      return;
    }

    requestNotificationPermission().then((granted) => {
      if (granted) {
        setReminderModalOpen(true);
      } else {
        toast({
          title: "Permiso denegado",
          description: "Necesitas permitir notificaciones para usar esta función",
          variant: "destructive",
        });
      }
    });
  };

  const handleEditReminder = (reminder: WaterReminder) => {
    setEditingReminder(reminder);
    setReminderModalOpen(true);
  };

  const handleReminderSaved = () => {
    loadReminders();
    toast({
      title: editingReminder ? "Recordatorio actualizado" : "Recordatorio añadido",
      description: "Los cambios han sido guardados correctamente",
    });
    setReminderModalOpen(false);
    setEditingReminder(undefined);
  };

  return (
    <>
      <Card className="bg-white dark:bg-secondary rounded-xl shadow-md mb-6">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Recordatorios</h2>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-1 text-primary border-primary hover:bg-primary/10"
              onClick={handleAddReminder}
            >
              <Plus className="h-4 w-4" />
              Añadir
            </Button>
          </div>

          {!notificationsAvailable && (
            <div className="bg-amber-50 dark:bg-amber-950/20 p-3 rounded-md mb-4 text-sm text-amber-700 dark:text-amber-400">
              <div className="flex items-start gap-2">
                <Bell className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <p>
                  Tu navegador no soporta notificaciones. Para recibir recordatorios, 
                  intenta usar un navegador moderno como Chrome, Firefox o Edge.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {reminders.length === 0 ? (
              <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-40" />
                <p>No tienes recordatorios configurados</p>
                <p className="text-sm mt-1">
                  Crea recordatorios para mantener tu hidratación al día
                </p>
              </div>
            ) : (
              reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-grow cursor-pointer" onClick={() => handleEditReminder(reminder)}>
                    <div className="flex-shrink-0">
                      <Clock className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    </div>
                    <div className="min-w-0 flex-grow">
                      <div className="font-medium truncate">
                        {reminder.label || `Recordatorio ${formatTime(reminder.time)}`}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formatTime(reminder.time)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="flex -space-x-1 mr-2">
                      {DAYS.map((day, index) => (
                        <div 
                          key={index}
                          className={`w-6 h-6 flex items-center justify-center text-xs rounded-full border ${
                            reminder.days.includes(index)
                              ? 'bg-primary/10 text-primary border-primary/30'
                              : 'bg-gray-100 text-gray-400 border-gray-200 dark:bg-gray-800 dark:border-gray-700'
                          }`}
                        >
                          {day}
                        </div>
                      ))}
                    </div>
                    <Switch
                      checked={reminder.enabled}
                      onCheckedChange={(checked) => handleToggleReminder(reminder.id, checked)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-gray-500 hover:text-red-500"
                      onClick={() => handleDeleteReminder(reminder.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <ReminderModal
        open={reminderModalOpen}
        onOpenChange={setReminderModalOpen}
        reminder={editingReminder}
        onSave={handleReminderSaved}
      />
    </>
  );
}