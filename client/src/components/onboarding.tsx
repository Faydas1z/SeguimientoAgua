import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Droplet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveUserData } from "@/lib/storage";
import { calculateWaterIntake } from "@/lib/calculations";
import { UserData } from "@/lib/types";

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

interface OnboardingProps {
  onComplete: (userData: UserData) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      weight: undefined,
      gender: undefined,
      activity: undefined,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const dailyGoal = calculateWaterIntake(values.weight, values.gender, values.activity);
    
    const userData: UserData = {
      name: values.name,
      weight: values.weight,
      gender: values.gender,
      activity: values.activity,
      dailyGoal,
      dailyProgress: 0,
      history: [],
      lastUpdate: new Date().toISOString().split('T')[0], // Store current date
    };
    
    saveUserData(userData);
    onComplete(userData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white dark:bg-background">
      <Card className="w-full max-w-md p-6 bg-white dark:bg-secondary rounded-2xl shadow-lg">
        <CardContent className="pt-6">
          <div className="text-center mb-6">
            <div className="inline-block p-3 rounded-full bg-primary mb-4">
              <Droplet className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold">¡Bienvenido a Hydrate!</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              Configura tu perfil para comenzar a seguir tu consumo de agua
            </p>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="Tu nombre" {...field} />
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
                      <Input 
                        type="number" 
                        placeholder="Ej. 70" 
                        min={1} 
                        max={500} 
                        {...field} 
                      />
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
                        defaultValue={field.value} 
                        className="flex space-x-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="male" id="male" />
                          <label htmlFor="male">Masculino</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="female" id="female" />
                          <label htmlFor="female">Femenino</label>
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
                      defaultValue={field.value}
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
                className="w-full bg-primary text-white hover:bg-primary/90 font-medium mt-6"
              >
                Comenzar a hidratar
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
