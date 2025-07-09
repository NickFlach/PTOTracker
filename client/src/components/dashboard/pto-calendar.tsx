import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { PtoRequest } from "@shared/schema";
import { format, startOfMonth, endOfMonth } from "date-fns";

interface PTOCalendarProps {
  onNewRequest: () => void;
}

export default function PTOCalendar({ onNewRequest }: PTOCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const currentMonth = selectedDate.getMonth() + 1;
  const currentYear = selectedDate.getFullYear();

  const { data: requests } = useQuery<PtoRequest[]>({
    queryKey: ["/api/pto-requests/calendar", currentYear, currentMonth],
  });

  const handlePreviousMonth = () => {
    setSelectedDate(new Date(currentYear, currentMonth - 2, 1));
  };

  const handleNextMonth = () => {
    setSelectedDate(new Date(currentYear, currentMonth, 1));
  };

  // Create a map of dates with PTO status
  const ptoDateMap = new Map();
  requests?.forEach((request) => {
    const startDate = new Date(request.startDate);
    const endDate = new Date(request.endDate);
    
    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      const dateKey = format(date, "yyyy-MM-dd");
      ptoDateMap.set(dateKey, request.status);
    }
  });

  const modifiers = {
    approved: (date: Date) => ptoDateMap.get(format(date, "yyyy-MM-dd")) === "approved",
    pending: (date: Date) => ptoDateMap.get(format(date, "yyyy-MM-dd")) === "pending",
    denied: (date: Date) => ptoDateMap.get(format(date, "yyyy-MM-dd")) === "denied",
  };

  const modifiersStyles = {
    approved: {
      backgroundColor: "#10b981",
      color: "white",
      borderRadius: "8px",
    },
    pending: {
      backgroundColor: "#f59e0b",
      color: "white",
      borderRadius: "8px",
    },
    denied: {
      backgroundColor: "#ef4444",
      color: "white",
      borderRadius: "8px",
    },
  };

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader className="border-b border-slate-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold text-slate-900">
            PTO Calendar
          </CardTitle>
          <Button onClick={onNewRequest} className="bg-brand-500 hover:bg-brand-600">
            <Plus className="mr-2 h-4 w-4" />
            New Request
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={handlePreviousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h3 className="text-lg font-semibold text-slate-900">
              {format(selectedDate, "MMMM yyyy")}
            </h3>
            <Button variant="ghost" size="icon" onClick={handleNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
              <span className="text-slate-600">Approved</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
              <span className="text-slate-600">Pending</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-slate-600">Denied</span>
            </div>
          </div>
        </div>

        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => date && setSelectedDate(date)}
          month={selectedDate}
          onMonthChange={setSelectedDate}
          modifiers={modifiers}
          modifiersStyles={modifiersStyles}
          className="rounded-md border-0"
        />
      </CardContent>
    </Card>
  );
}
