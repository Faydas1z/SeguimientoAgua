import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  getWeeklyData, 
  getMonthlyData, 
  getYearlyData, 
  getRecentHistory 
} from "@/lib/storage";
import { cn } from "@/lib/utils";
import { useWaterContext } from "@/lib/context";

type Period = "week" | "month" | "year";

export default function History() {
  const [activePeriod, setActivePeriod] = useState<Period>("week");
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [yearlyData, setYearlyData] = useState<any[]>([]);
  const [recentHistory, setRecentHistory] = useState<any[]>([]);
  const { refreshCount } = useWaterContext();
  
  // Refresh data function
  const refreshData = () => {
    setWeeklyData(getWeeklyData());
    setMonthlyData(getMonthlyData());
    setYearlyData(getYearlyData());
    setRecentHistory(getRecentHistory());
  };
  
  // Fetch data when component mounts, period changes or refresh is triggered
  useEffect(() => {
    refreshData();
    
    // También configuramos un intervalo para asegurar que los datos se mantengan actualizados
    // incluso si hay algún problema con el contexto
    const interval = setInterval(refreshData, 3000);
    return () => clearInterval(interval);
  }, [activePeriod, refreshCount]);

  return (
    <div className="px-4 py-6">
      <div className="max-w-md mx-auto">
        {/* Time Period Filter */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex rounded-md shadow-sm" role="group">
            <Button
              variant="outline"
              className={cn(
                "py-2 px-4 text-sm font-medium text-primary border rounded-l-lg",
                activePeriod === "week" && "bg-gray-100 dark:bg-gray-700"
              )}
              onClick={() => setActivePeriod("week")}
            >
              Semana
            </Button>
            <Button
              variant="outline"
              className={cn(
                "py-2 px-4 text-sm font-medium text-primary border-t border-b border-r border-l-0 rounded-none",
                activePeriod === "month" && "bg-gray-100 dark:bg-gray-700"
              )}
              onClick={() => setActivePeriod("month")}
            >
              Mes
            </Button>
            <Button
              variant="outline"
              className={cn(
                "py-2 px-4 text-sm font-medium text-primary border rounded-r-lg",
                activePeriod === "year" && "bg-gray-100 dark:bg-gray-700"
              )}
              onClick={() => setActivePeriod("year")}
            >
              Año
            </Button>
          </div>
        </div>
        
        {/* Weekly View */}
        {activePeriod === "week" && (
          <Card className="bg-white dark:bg-secondary rounded-xl shadow-md mb-6">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold mb-4">Esta semana</h2>
              
              <div className="flex justify-between items-end h-48 mb-2">
                {weeklyData.map((day, index) => (
                  <div key={index} className="flex flex-col items-center space-y-2">
                    <div 
                      className={cn(
                        "w-8 rounded-t-lg",
                        day.isFuture || day.amount === 0 
                          ? "bg-gray-200 dark:bg-gray-700" 
                          : day.percentage > 200
                            ? "bg-red-500" // Más del 200% - rojo
                            : day.percentage > 100
                              ? "bg-yellow-500" // Entre 100% y 200% - amarillo/dorado
                              : day.percentage >= 95
                                ? "bg-green-500" // Entre 95% y 100% - verde
                                : "bg-primary", // Menos del 95% - azul (color primario)
                        // Height based on percentage of target, minimum 5%, maximum 100%
                        "transition-all duration-500"
                      )}
                      style={{ height: `${Math.max(5, Math.min(day.percentage || 0, 100))}%` }}
                    ></div>
                    <span className="text-xs">{day.day}</span>
                  </div>
                ))}
              </div>
              
              <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span className="text-xs">Superado x2</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className="text-xs">Completado</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-xs">Casi completo</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-primary rounded"></div>
                  <span className="text-xs">En progreso</span>
                </div>
              </div>
              
              {weeklyData.length > 0 && (
                <div className="flex justify-between items-center border-t border-gray-100 dark:border-gray-700 pt-4">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Promedio: {(weeklyData.reduce((acc, day) => acc + day.amount, 0) / 
                    weeklyData.filter(day => !day.isFuture).length).toFixed(1)} L / día
                  </div>
                  <div className="text-sm font-medium text-green-500">
                    {Math.round(weeklyData.reduce((acc, day) => acc + day.percentage, 0) / 
                    weeklyData.filter(day => !day.isFuture).length)}% del objetivo
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
        
        {/* Monthly View */}
        {activePeriod === "month" && (
          <Card className="bg-white dark:bg-secondary rounded-xl shadow-md mb-6">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold mb-4">Este mes</h2>
              
              <div className="grid grid-cols-7 gap-2 mb-4">
                {monthlyData.map((day, index) => (
                  <div 
                    key={index}
                    className={cn(
                      "h-8 rounded flex items-center justify-center text-xs",
                      day.isFuture ? "bg-gray-200 dark:bg-gray-700" :
                      day.intensity === 0 ? "bg-blue-50 dark:bg-blue-900/10" :
                      day.intensity > 1.5 ? "bg-red-500" : // Más del 150% del objetivo
                      day.intensity > 1 ? "bg-yellow-500" : // Entre 100% y 150% 
                      day.intensity > 0.95 ? "bg-green-500" : // Entre 95% y 100%
                      "bg-primary/90" // Menos del 95%
                    )}
                    style={{ 
                      opacity: day.isFuture ? 0.5 : 
                      day.intensity === 0 ? 0.3 : 0.9
                    }}
                  >
                    {day.day}
                  </div>
                ))}
              </div>
              
              <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className="text-xs">Meta completa</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-xs">Casi completa</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-primary rounded"></div>
                  <span className="text-xs">En progreso</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <span className="text-xs">Sin datos</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Yearly View */}
        {activePeriod === "year" && (
          <Card className="bg-white dark:bg-secondary rounded-xl shadow-md mb-6">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold mb-4">Este año</h2>
              
              <div className="flex justify-between items-end h-48 mb-4">
                {yearlyData.map((month, index) => (
                  <div key={index} className="flex flex-col items-center space-y-2">
                    <div 
                      className={cn(
                        "w-6 rounded-t-lg",
                        month.isFuture || month.percentage === 0 
                          ? "bg-gray-200 dark:bg-gray-700" 
                          : month.percentage > 2
                            ? "bg-red-500" // Más del 200% - rojo
                            : month.percentage > 1
                              ? "bg-yellow-500" // Entre 100% y 200% - amarillo/dorado
                              : month.percentage >= 0.95
                                ? "bg-green-500" // Entre 95% y 100% - verde
                                : "bg-primary", // Menos del 95% - azul (color primario)
                        "transition-all duration-500"
                      )}
                      style={{ 
                        height: `${Math.max(5, Math.min((month.percentage || 0) * 100, 100))}%`
                      }}
                    ></div>
                    <span className="text-xs">{month.month}</span>
                  </div>
                ))}
              </div>
              
              <div className="flex flex-wrap items-center justify-center gap-3 mt-4 mb-2">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span className="text-xs">Superado +200%</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className="text-xs">Completado</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-xs">Casi completo</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-primary rounded"></div>
                  <span className="text-xs">En progreso</span>
                </div>
              </div>
              
              <div className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
                {yearlyData.some(m => m.percentage > 0) ? (
                  <>
                    Meses con mejor hidratación: {
                      yearlyData
                        .filter(m => !m.isFuture && m.percentage > 0)
                        .sort((a, b) => b.percentage - a.percentage)
                        .slice(0, 2)
                        .map(m => m.month)
                        .join(' y ')
                    }
                  </>
                ) : (
                  "No hay suficientes datos para mostrar estadísticas anuales"
                )}
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Water Records */}
        <Card className="bg-white dark:bg-secondary rounded-xl shadow-md">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Registro detallado</h2>
            
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {recentHistory.length > 0 ? (
                recentHistory.map((entry, index) => (
                  <div key={index} className="py-3">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-medium">
                        {entry.isToday ? 'Hoy' : new Date(entry.date).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long'
                        })}
                      </h3>
                      <span className={cn(
                        "text-sm",
                        entry.percentage >= 90 ? "text-green-500" :
                        entry.percentage >= 60 ? "text-yellow-500" : "text-red-500"
                      )}>
                        {entry.totalAmount.toFixed(1)}L / {entry.target.toFixed(1)}L
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {entry.percentage >= 100 ? (
                        "¡Objetivo completado! 100%"
                      ) : (
                        `${entry.percentage}% del objetivo diario`
                      )}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  No hay registro de hidratación aún.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
