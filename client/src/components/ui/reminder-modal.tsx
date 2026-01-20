import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { v4 as uuidv4 } from "uuid";
import { saveReminder, WaterReminder } from "@/lib/notifications";

type ReminderModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reminder?: WaterReminder;
  onSave?: () => void;
};

export function ReminderModal({ 
  open, 
  onOpenChange, 
  reminder,
  onSave
}: ReminderModalProps) {
  const [time, setTime] = useState("12:00");
  const [label, setLabel] = useState("");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  
  // Array con los días de la semana (para mostrar en la interfaz)
  const weekdays = [
    { value: 0, label: "Domingo" },
    { value: 1, label: "Lunes" },
    { value: 2, label: "Martes" },
    { value: 3, label: "Miércoles" },
    { value: 4, label: "Jueves" },
    { value: 5, label: "Viernes" },
    { value: 6, label: "Sábado" },
  ];

  useEffect(() => {
    if (reminder) {
      setTime(reminder.time);
      setLabel(reminder.label || "");
      setSelectedDays(reminder.days);
    } else {
      // Valores por defecto para un nuevo recordatorio
      setTime("12:00");
      setLabel("");
      setSelectedDays([1, 2, 3, 4, 5]); // Lunes a viernes por defecto
    }
  }, [reminder, open]);

  const handleDayToggle = (day: number) => {
    setSelectedDays(prev => {
      if (prev.includes(day)) {
        return prev.filter(d => d !== day);
      } else {
        return [...prev, day].sort();
      }
    });
  };

  const handleSave = () => {
    // Si no hay días seleccionados, no guardar
    if (selectedDays.length === 0) {
      return;
    }
    
    const newReminder: WaterReminder = {
      id: reminder?.id || uuidv4(),
      time,
      enabled: reminder?.enabled !== undefined ? reminder.enabled : true,
      days: selectedDays,
      label: label.trim() || undefined,
    };
    
    saveReminder(newReminder);
    if (onSave) onSave();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{reminder ? "Editar recordatorio" : "Nuevo recordatorio"}</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="time">Hora</Label>
            <Input
              id="time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="label">Etiqueta (opcional)</Label>
            <Input
              id="label"
              placeholder="Ej: Recordatorio de la mañana"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          
          <div className="grid gap-2">
            <Label>Repetir en</Label>
            <div className="grid grid-cols-2 gap-2">
              {weekdays.map(day => (
                <div key={day.value} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`day-${day.value}`} 
                    checked={selectedDays.includes(day.value)}
                    onCheckedChange={() => handleDayToggle(day.value)}
                  />
                  <label
                    htmlFor={`day-${day.value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {day.label}
                  </label>
                </div>
              ))}
            </div>
            {selectedDays.length === 0 && (
              <p className="text-sm text-red-500 mt-1">Selecciona al menos un día</p>
            )}
          </div>
        </div>
        
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={selectedDays.length === 0}
          >
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}