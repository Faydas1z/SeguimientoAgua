import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, BarChart, User } from "lucide-react";

export default function TabNavigation() {
  const [location, setLocation] = useLocation();

  const tabs = [
    {
      id: "dashboard",
      path: "/",
      label: "Inicio",
      icon: Home,
    },
    {
      id: "history",
      path: "/history",
      label: "Historial",
      icon: BarChart,
    },
    {
      id: "profile",
      path: "/profile",
      label: "Perfil",
      icon: User,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-secondary border-t border-gray-200 dark:border-gray-700 py-2 px-4 z-40">
      <div className="flex justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive = tab.path === location;
          
          return (
            <button
              key={tab.id}
              className={cn(
                "flex flex-col items-center justify-center w-20 py-1",
                isActive 
                  ? "text-primary" 
                  : "text-gray-500 dark:text-gray-400"
              )}
              onClick={() => setLocation(tab.path)}
            >
              <tab.icon className="h-6 w-6" />
              <span className="text-xs mt-1">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
