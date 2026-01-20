import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getUserData, updateUserProfile, resetWaterData } from "@/lib/storage";
import { calculateWaterIntake } from "@/lib/calculations";
import { CheckCircle, Droplet, AlertTriangle, Sun, Moon } from "lucide-react";
import { useWaterContext } from "@/lib/context";
import { useTheme } from "@/hooks/use-theme";
import { RemindersList } from "@/components/ui/reminders-list";
import { initNotifications } from "@/lib/notifications";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const formSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  weight: z.coerce.number().min(1, "El peso debe ser mayor a 0").max(500, "El peso debe ser menor a 500"),
  gender: z.enum(["male", "female"], {
    required_error: "Por favor seleccione un género",
  }),
  activity: z.enum(["sedentary", "light", "active", "very_active"], {
    required_error: "Por favor seleccione un nivel de actividad",
  }),
});

export default function Profile() {
  const { toast } = useToast();
  const { triggerRefresh } = useWaterContext();
  const { theme, toggleTheme } = useTheme();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      weight: undefined,
      gender: undefined,
      activity: undefined,
    },
  });
  
  // Load user data on component mount
  useEffect(() => {
    const userData = getUserData();
    if (userData) {
      form.reset({
        name: userData.name,
        weight: userData.weight,
        gender: userData.gender,
        activity: userData.activity,
      });
    }
  }, [form]);
  
  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const dailyGoal = calculateWaterIntake(values.weight, values.gender, values.activity);
    
    // Update user profile
    updateUserProfile(
      values.name,
      values.weight,
      values.gender,
      values.activity,
      dailyGoal
    );
    
    // Trigger refresh for other components to update
    triggerRefresh();
    
    // Show success toast
    toast({
      title: "Perfil actualizado",
      description: "Tu información se ha actualizado correctamente",
      variant: "default",
    });
  };
  
  const userData = getUserData();
  const dailyGoal = userData?.dailyGoal || 0;
  
  // Inicializar sistema de notificaciones
  useEffect(() => {
    initNotifications();
  }, []);

  return (
    <div className="px-4 py-6">
      <div className="max-w-md mx-auto">
        <Card className="bg-white dark:bg-secondary rounded-xl shadow-md mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Editar perfil</h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Peso (kg)</FormLabel>
                      <FormControl>
                        <Input type="number" min={1} max={500} {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel>Género</FormLabel>
                      <FormControl>
                        <RadioGroup 
                          onValueChange={field.onChange} 
                          value={field.value} 
                          className="flex space-x-4"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="male" id="edit-male" />
                            <label htmlFor="edit-male">Masculino</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="female" id="edit-female" />
                            <label htmlFor="edit-female">Femenino</label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="activity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nivel de actividad</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona una opción" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sedentary">Sedentaria (poco activa)</SelectItem>
                          <SelectItem value="light">Poco activa</SelectItem>
                          <SelectItem value="active">Activa</SelectItem>
                          <SelectItem value="very_active">Muy activa</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                
                <Button 
                  type="submit" 
                  className="w-full bg-primary text-white hover:bg-primary/90"
                >
                  Guardar cambios
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        
        {/* Water Intake Information */}
        <Card className="bg-white dark:bg-secondary rounded-xl shadow-md mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Información de consumo</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300">Consumo recomendado diario</h3>
                <p className="text-2xl font-bold text-primary">{dailyGoal.toFixed(1)} litros</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Basado en tu peso, género y nivel de actividad
                </p>
              </div>
              
              <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Consejos para mantenerte hidratado
                </h3>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-primary mr-2 flex-shrink-0" />
                    Bebe un vaso de agua al despertar para activar tu metabolismo
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-primary mr-2 flex-shrink-0" />
                    Lleva siempre una botella de agua contigo
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-primary mr-2 flex-shrink-0" />
                    Establece recordatorios regulares para beber agua
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-primary mr-2 flex-shrink-0" />
                    Consume frutas y verduras con alto contenido de agua
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-primary mr-2 flex-shrink-0" />
                    Bebe antes, durante y después del ejercicio
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Recordatorios */}
        <RemindersList />
        
        {/* Appearance Settings Card */}
        <Card className="bg-white dark:bg-secondary rounded-xl shadow-md mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Apariencia</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-700 dark:text-gray-300">Tema</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Cambia entre modo claro y oscuro
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={toggleTheme}
                  className="p-2 rounded-full"
                >
                  {theme === "dark" ? (
                    <Sun className="h-5 w-5" />
                  ) : (
                    <Moon className="h-5 w-5" />
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Reset Data Card */}
        <Card className="bg-white dark:bg-secondary rounded-xl shadow-md">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Reiniciar datos</h2>
            
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Puedes reiniciar todos los datos de hidratación manteniendo tu perfil de usuario intacto.
                Esta acción eliminará todo el historial de hidratación y no se puede deshacer.
              </p>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="destructive" 
                    className="w-full bg-red-500 hover:bg-red-600 text-white"
                  >
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Reiniciar datos de hidratación
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción eliminará todos tus datos de consumo de agua y tu historial. 
                      No afectará tu información de perfil. Esta acción no se puede deshacer.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        resetWaterData();
                        // Trigger refresh to update other components
                        triggerRefresh();
                        toast({
                          title: "Datos reiniciados",
                          description: "Todos tus datos de hidratación han sido reiniciados correctamente",
                          variant: "default",
                        });
                      }}
                    >
                      Continuar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
