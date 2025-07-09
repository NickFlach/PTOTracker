import { useState } from "react";
import NavigationHeader from "@/components/layout/navigation-header";
import DashboardStats from "@/components/dashboard/dashboard-stats";
import PTOCalendar from "@/components/dashboard/pto-calendar";
import QuickActions from "@/components/dashboard/quick-actions";
import RecentRequests from "@/components/dashboard/recent-requests";
import PTOBalanceProgress from "@/components/dashboard/pto-balance-progress";
import NewPTORequestModal from "@/components/modals/new-pto-request-modal";
import PTOSettingsModal from "@/components/modals/pto-settings-modal";

export default function HomePage() {
  const [isNewRequestModalOpen, setIsNewRequestModalOpen] = useState(false);
  const [isPTOSettingsModalOpen, setIsPTOSettingsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-6 py-8">
        <DashboardStats />
        
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2">
            <PTOCalendar onNewRequest={() => setIsNewRequestModalOpen(true)} />
          </div>
          
          <div className="space-y-6">
            <QuickActions
              onNewRequest={() => setIsNewRequestModalOpen(true)}
              onPTOSettings={() => setIsPTOSettingsModalOpen(true)}
            />
            <RecentRequests />
            <PTOBalanceProgress />
          </div>
        </div>
      </div>

      <NewPTORequestModal
        isOpen={isNewRequestModalOpen}
        onClose={() => setIsNewRequestModalOpen(false)}
      />
      
      <PTOSettingsModal
        isOpen={isPTOSettingsModalOpen}
        onClose={() => setIsPTOSettingsModalOpen(false)}
      />
    </div>
  );
}
