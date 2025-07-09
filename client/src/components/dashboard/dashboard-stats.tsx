import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, CalendarMinus, HourglassIcon, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface PTOSummary {
  totalAnnual: number;
  used: number;
  pending: number;
  available: number;
}

export default function DashboardStats() {
  const { data: summary, isLoading } = useQuery<PTOSummary>({
    queryKey: ["/api/pto-summary"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="w-12 h-12 rounded-lg" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const stats = [
    {
      title: "Available PTO",
      value: summary?.available || 0,
      unit: "hours remaining",
      icon: Clock,
      bgColor: "bg-emerald-100",
      iconColor: "text-emerald-600",
    },
    {
      title: "Used PTO",
      value: summary?.used || 0,
      unit: "hours this year",
      icon: CalendarMinus,
      bgColor: "bg-amber-100",
      iconColor: "text-amber-600",
    },
    {
      title: "Pending Requests",
      value: summary?.pending || 0,
      unit: "hours awaiting approval",
      icon: HourglassIcon,
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Total Annual",
      value: summary?.totalAnnual || 0,
      unit: "hours allocated",
      icon: Calendar,
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat) => (
        <Card key={stat.title} className="border border-slate-200 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-sm text-slate-500">{stat.unit}</p>
              </div>
              <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                <stat.icon className={`${stat.iconColor} h-6 w-6`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
