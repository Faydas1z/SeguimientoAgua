import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlusIcon, MinusIcon, Droplet } from "lucide-react";
import { cn } from "@/lib/utils";
import { addWaterEntry } from "@/lib/storage";
import { useWaterContext } from "@/lib/context";

type AddWaterModalProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  onAddWater: () => void;
};

type PresetButtonProps = {
  value: number;
  selectedValue: number;
  onClick: (value: number) => void;
};

const PresetButton = ({ value, selectedValue, onClick }: PresetButtonProps) => (
  <Button
    variant="outline"
    className={cn(
      "bg-blue-50 dark:bg-blue-900/20 text-primary hover:text-primary",
      value === selectedValue && "border-2 border-primary"
    )}
    onClick={() => onClick(value)}
  >
    {value}ml
  </Button>
);

export function AddWaterModal({ open, setOpen, onAddWater }: AddWaterModalProps) {
  const [amount, setAmount] = useState(250);
  const { triggerRefresh } = useWaterContext();
  
  const handleAmountChange = (value: string) => {
    const parsedValue = parseInt(value);
    if (!isNaN(parsedValue) && parsedValue > 0) {
      setAmount(parsedValue);
    }
  };

  const decreaseAmount = () => {
    if (amount > 50) {
      setAmount(amount - 50);
    }
  };

  const increaseAmount = () => {
    setAmount(amount + 50);
  };

  const handleAddWater = () => {
    if (amount > 0) {
      addWaterEntry(amount);
      onAddWater();
      setOpen(false);
      
      // Trigger refresh to update data in real-time
      triggerRefresh();
    }
  };

  const presetValues = [50, 250, 500, 1000];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="bg-white dark:bg-secondary sm:max-w-md rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Añadir agua</DialogTitle>
        </DialogHeader>
        
        <div className="mb-6">
          <label htmlFor="water-amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Cantidad (ml)
          </label>
          <div className="flex items-center">
            <Button
              variant="secondary"
              className="rounded-r-none"
              onClick={decreaseAmount}
            >
              <MinusIcon className="h-4 w-4" />
            </Button>
            <Input
              id="water-amount"
              type="number"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              min={50}
              step={50}
              className="rounded-none text-center"
            />
            <Button
              variant="secondary"
              className="rounded-l-none"
              onClick={increaseAmount}
            >
              <PlusIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-3 mb-6">
          {presetValues.map((value) => (
            <PresetButton
              key={value}
              value={value}
              selectedValue={amount}
              onClick={setAmount}
            />
          ))}
        </div>
        
        <Button 
          className="w-full bg-primary text-white hover:bg-primary/90"
          onClick={handleAddWater}
        >
          <Droplet className="mr-2 h-4 w-4" />
          Añadir
        </Button>
      </DialogContent>
    </Dialog>
  );
}
