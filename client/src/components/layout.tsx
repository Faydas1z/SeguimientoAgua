import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Sun, Moon, Droplet } from "lucide-react";
import { Button } from "@/components/ui/button";
import TabNavigation from "@/components/tab-navigation";
import { useTheme } from "@/hooks/use-theme";
import { getUserData } from "@/lib/storage";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const [userName, setUserName] = useState<string>("");
  const [location] = useLocation();

  useEffect(() => {
    // Get user data from local storage
    const userData = getUserData();
    if (userData) {
      setUserName(userData.name);
    }
  }, [location]);

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="bg-primary text-white shadow-md">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Droplet className="h-8 w-8" />
            <h1 className="text-xl font-bold">Hydrate</h1>
          </div>
        </div>
        <div className="container mx-auto px-4 pb-3 text-sm">
          {userName && `¡Hola, ${userName}!`}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>

      {/* Tab Navigation */}
      <TabNavigation />
    </div>
  );
}
