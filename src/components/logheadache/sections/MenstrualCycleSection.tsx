import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Upload } from "lucide-react";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { addDays, format, differenceInDays } from "date-fns";
import { useTestContext } from "@/contexts/TestContext";
import { Button } from "@/components/ui/button";
import { CycleDataImport } from "@/components/profile/CycleDataImport";
import { isDemoMode } from "@/lib/demoMode";

export interface MenstrualCycleData {
  phase: string;
  lastPeriodStartDate: Date | undefined;
  cycleLength: number;
  currentDayOfCycle: number | undefined;
}

interface MenstrualCycleSectionProps {
  onCycleDataCapture?: (cycleTrigger: string) => void;
}

export function MenstrualCycleSection({ onCycleDataCapture }: MenstrualCycleSectionProps) {
  const [lastPeriodStartDate, setLastPeriodStartDate] = useState<Date | undefined>(() => isDemoMode() ? new Date('2026-10-30T12:00:00.000Z') : undefined);
  const [showImport, setShowImport] = useState(false);
  const [averageCycleLength, setAverageCycleLength] = useState<number>(28);
  const { premiumFeatures } = useTestContext();
  
  // Check if menstrual cycle tracking is enabled in premium features
  const isEnabled = premiumFeatures.menstrual_tracking;

  // Calculate current phase based on last period and cycle length
  const calculatePhase = (): { phase: string; dayOfCycle: number | undefined } => {
    if (!lastPeriodStartDate) return { phase: "unknown", dayOfCycle: undefined };
    
    const today = new Date();
    const daysSinceLastPeriod = differenceInDays(today, lastPeriodStartDate);
    const currentDayInCycle = (daysSinceLastPeriod % averageCycleLength) + 1;
    
    // Simple phase calculation (would be more nuanced in a real app)
    // Menstrual: days 1-5
    // Follicular: days 6-10
    // Ovulation: days 11-14
    // Luteal: days 15+
    
    if (currentDayInCycle <= 5) {
      return { phase: "menstrual", dayOfCycle: currentDayInCycle };
    } else if (currentDayInCycle <= 10) {
      return { phase: "follicular", dayOfCycle: currentDayInCycle };
    } else if (currentDayInCycle <= 14) {
      return { phase: "ovulation", dayOfCycle: currentDayInCycle };
    } else {
      return { phase: "luteal", dayOfCycle: currentDayInCycle };
    }
  };
  
  const { phase, dayOfCycle } = calculatePhase();

  // Notify parent when cycle data changes
  useEffect(() => {
    if (!isDemoMode() && lastPeriodStartDate && onCycleDataCapture && phase !== "unknown") {
      const cycleTrigger = `Cycle Phase: ${phase} (Day ${dayOfCycle})`;
      onCycleDataCapture(cycleTrigger);
    }
  }, [lastPeriodStartDate, averageCycleLength, phase, dayOfCycle, onCycleDataCapture]);

  // Next expected period date
  const getNextPeriodDate = (): string => {
    if (!lastPeriodStartDate) return "Unknown";
    const nextPeriodDate = addDays(lastPeriodStartDate, averageCycleLength);
    return format(nextPeriodDate, "PPP");
  };

  if (!isEnabled) {
    return null; // Don't render if not enabled in premium features
  }

  return (
    <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm mb-4">
      <div className="p-4 space-y-4">
        <div className="flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-rose-400" />
          <h2 className="text-lg font-medium text-white">Menstrual Cycle Tracking</h2>
        </div>
        
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 space-y-2">
          <p className="text-sm font-medium text-foreground">Already tracking your cycle in another app?</p>
          <p className="text-sm text-muted-foreground">
            You can import a compatible CSV export from Clue, Flo or another cycle app.
            This is a file upload, not automatic syncing. Preview the entries before you choose to save them.
            Or keep using the manual fields below.
          </p>
          <Button variant="outline" onClick={() => setShowImport(!showImport)} aria-expanded={showImport} aria-controls="cycle-app-import">
            <Upload className="h-4 w-4 mr-2" />
            {showImport ? "Hide cycle import" : "Import cycle data from an app"}
          </Button>
          {showImport && <div id="cycle-app-import"><CycleDataImport /></div>}
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-gray-300">Last period start date</Label>
              <DatePicker
                date={lastPeriodStartDate}
                onDateChange={setLastPeriodStartDate}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">Average cycle length</Label>
              <Select 
                value={averageCycleLength.toString()}
                onValueChange={(value) => setAverageCycleLength(parseInt(value))}
              >
                <SelectTrigger className="bg-gray-700/40 border-gray-700 text-white">
                  <SelectValue placeholder="Select a cycle length" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 10 }, (_, i) => i + 23).map((days) => (
                    <SelectItem key={days} value={days.toString()}>
                      {days} days
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="rounded-lg bg-gray-700/30 p-4 border border-gray-600">
            <div className="grid grid-cols-2 gap-y-2">
              <div className="text-gray-300">Current phase:</div>
              <div className="text-rose-300 font-medium capitalize">{phase}</div>
              
              <div className="text-gray-300">Day in cycle:</div>
              <div className="text-white">{dayOfCycle || "Unknown"}</div>
              
              <div className="text-gray-300">Next period:</div>
              <div className="text-white">{getNextPeriodDate()}</div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}