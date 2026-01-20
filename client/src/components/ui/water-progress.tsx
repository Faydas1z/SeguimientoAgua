import { useEffect, useState } from "react";
import { Droplet } from "lucide-react";
import { getUserData } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface WaterProgressProps {
  current: number;
  target: number;
}

export function WaterProgress({ current, target }: WaterProgressProps) {
  const [offset, setOffset] = useState(0);
  const [progressColor, setProgressColor] = useState("text-primary");
  
  // Calculate the offset for the progress ring
  useEffect(() => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    
    // Calcular progreso y permitir valores mayores a 1 para múltiples vueltas
    const progressRatio = current / target;
    const progress = progressRatio % 2; // Mantener el offset dentro del rango visual
    setOffset(circumference - progress * circumference);
    
    // Cambiar el color según el nivel de progreso
    if (progressRatio > 2) {
      // Más de 2 veces el objetivo (tercera vuelta) - rojo degradado
      setProgressColor("text-red-500");
    } else if (progressRatio > 1) {
      // Entre 1 y 2 veces el objetivo (segunda vuelta) - amarillo/dorado
      setProgressColor("text-yellow-500");
    } else if (progressRatio > 0.99) {
      // Justo al completar el objetivo - verde
      setProgressColor("text-green-500");
    } else {
      // Menos del 100% - color primario
      setProgressColor("text-primary");
    }
  }, [current, target]);

  // Format displayed numbers to 1 decimal place
  const formattedCurrent = current.toFixed(1);
  const formattedTarget = target.toFixed(1);
  
  // Calculate percentage
  const progressRatio = current / target;
  const percentage = Math.round(progressRatio * 100);
  
  // Format percentage text with vuelta indicator
  const getPercentageText = () => {
    if (progressRatio > 2) {
      return `¡${percentage}%! (3ª vuelta)`;
    } else if (progressRatio > 1) {
      return `¡${percentage}%! (2ª vuelta)`;
    } else {
      return `${percentage}%`;
    }
  };

  return (
    <div className="flex justify-center mb-6">
      <div className="relative w-48 h-48 flex items-center justify-center">
        <svg className="w-full h-full" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle 
            className="text-gray-200 dark:text-gray-700" 
            strokeWidth="8" 
            stroke="currentColor" 
            fill="transparent" 
            r="40" 
            cx="50" 
            cy="50" 
          />
          {/* Progress circle */}
          <circle 
            className={cn("progress-ring-circle", progressColor)} 
            strokeWidth="8" 
            stroke="currentColor" 
            fill="transparent" 
            r="40" 
            cx="50" 
            cy="50" 
            strokeDasharray={`${2 * Math.PI * 40} ${2 * Math.PI * 40}`}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-bold">{formattedCurrent}</span>
          <span className="text-md text-gray-500 dark:text-gray-400">/ {formattedTarget} L</span>
          <span className={cn("text-sm mt-1", progressColor)}>{getPercentageText()}</span>
        </div>
        
        {/* Water drop animation */}
        <div className="water-drop absolute -bottom-2">
          <Droplet className={cn("h-8 w-8 fill-current", progressColor)} />
        </div>
      </div>
    </div>
  );
}
