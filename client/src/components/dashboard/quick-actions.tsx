import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, History, Settings } from "lucide-react";

interface QuickActionsProps {
  onNewRequest: () => void;
  onPTOSettings: () => void;
}

export default function QuickActions({ onNewRequest, onPTOSettings }: QuickActionsProps) {
  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-900">
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button 
          onClick={onNewRequest}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          Request PTO
        </Button>
        <Button variant="secondary" className="w-full">
          <History className="mr-2 h-4 w-4" />
          View History
        </Button>
        <Button 
          variant="secondary" 
          className="w-full"
          onClick={onPTOSettings}
        >
          <Settings className="mr-2 h-4 w-4" />
          PTO Settings
        </Button>
      </CardContent>
    </Card>
  );
}
