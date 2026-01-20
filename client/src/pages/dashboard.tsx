import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { WaterProgress } from "@/components/ui/water-progress";
import { WaterEntry } from "@/components/ui/water-entry";
import { AddWaterModal } from "@/components/ui/add-water-modal";
import { getUserData, addWaterEntry } from "@/lib/storage";
import { WaterEntry as WaterEntryType } from "@/lib/types";
import { useWaterContext } from "@/lib/context";

export default function Dashboard() {
  const [waterData, setWaterData] = useState({
    current: 0,
    target: 2.5,
  });
  const [todayEntries, setTodayEntries] = useState<WaterEntryType[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const { refreshCount } = useWaterContext();
  
  const refreshData = () => {
    const userData = getUserData();
    if (userData) {
      setWaterData({
        current: userData.dailyProgress,
        target: userData.dailyGoal,
      });
      setTodayEntries(userData.todayEntries || []);
    }
  };
  
  // Refresh when component mounts and when refresh count changes
  useEffect(() => {
    refreshData();
  }, [refreshCount]);
  
  useEffect(() => {
    // Initial load
    refreshData();
  }, []);
  
  const handleAddWater = () => {
    refreshData();
  };

  return (
    <div className="px-4 py-6">
      <div className="max-w-md mx-auto">
        <Card className="bg-white dark:bg-secondary rounded-xl shadow-md mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4 text-center">Progreso diario</h2>
            
            <WaterProgress 
              current={waterData.current} 
              target={waterData.target} 
            />
            
            <div className="flex justify-center">
              <Button 
                className="flex items-center space-x-2 bg-primary text-white hover:bg-primary/90"
                onClick={() => setModalOpen(true)}
              >
                <PlusIcon className="h-5 w-5" />
                <span>Añadir agua</span>
              </Button>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white dark:bg-secondary rounded-xl shadow-md">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Hoy has bebido</h2>
            
            <div className="space-y-3">
              {todayEntries.length > 0 ? (
                todayEntries.map((entry, index) => (
                  <WaterEntry key={index} entry={entry} />
                ))
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  Aún no has registrado consumo de agua hoy.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <AddWaterModal 
        open={modalOpen} 
        setOpen={setModalOpen} 
        onAddWater={handleAddWater} 
      />
    </div>
  );
}
