import { Droplet } from "lucide-react";
import { cn } from "@/lib/utils";
import { WaterEntry as WaterEntryType } from "@/lib/types";
import { formatTime } from "@/lib/utils";

interface WaterEntryProps {
  entry: WaterEntryType;
  className?: string;
}

export function WaterEntry({ entry, className }: WaterEntryProps) {
  return (
    <div className={cn(
      "flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg",
      className
    )}>
      <div className="flex items-center">
        <Droplet className="h-5 w-5 text-primary mr-3" />
        <span>{entry.amount} ml</span>
      </div>
      <span className="text-sm text-gray-500 dark:text-gray-400">
        {formatTime(entry.timestamp)}
      </span>
    </div>
  );
}
