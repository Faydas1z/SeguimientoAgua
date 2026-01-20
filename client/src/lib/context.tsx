import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type WaterContextType = {
  refreshCount: number;
  triggerRefresh: () => void;
};

const WaterContext = createContext<WaterContextType | undefined>(undefined);

export function WaterProvider({ children }: { children: ReactNode }) {
  const [refreshCount, setRefreshCount] = useState<number>(0);

  const triggerRefresh = () => {
    setRefreshCount(prev => prev + 1);
  };

  return (
    <WaterContext.Provider value={{ refreshCount, triggerRefresh }}>
      {children}
    </WaterContext.Provider>
  );
}

export function useWaterContext() {
  const context = useContext(WaterContext);
  if (context === undefined) {
    throw new Error('useWaterContext must be used within a WaterProvider');
  }
  return context;
}