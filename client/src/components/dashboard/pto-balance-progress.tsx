import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

interface PTOSummary {
  totalAnnual: number;
  used: number;
  pending: number;
  available: number;
}

export default function PTOBalanceProgress() {
  const { data: summary, isLoading } = useQuery<PTOSummary>({
    queryKey: ["/api/pto-summary"],
  });

  if (isLoading) {
    return (
      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">
            PTO Usage
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-12" />
            </div>
            <Skeleton className="w-full h-3 rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
            <div className="text-center">
              <Skeleton className="h-8 w-12 mx-auto mb-1" />
              <Skeleton className="h-3 w-16 mx-auto" />
            </div>
            <div className="text-center">
              <Skeleton className="h-8 w-12 mx-auto mb-1" />
              <Skeleton className="h-3 w-16 mx-auto" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const usagePercentage = summary ? (summary.used / summary.totalAnnual) * 100 : 0;

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-900">
          PTO Usage
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-600">Used this year</span>
            <span className="font-medium text-slate-900">
              {usagePercentage.toFixed(1)}%
            </span>
          </div>
          <Progress value={usagePercentage} className="w-full h-3" />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>{summary?.used || 0} hours</span>
            <span>{summary?.totalAnnual || 0} hours</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
          <div className="text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {summary?.available || 0}
            </p>
            <p className="text-xs text-slate-600">Available</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-600">
              {summary?.pending || 0}
            </p>
            <p className="text-xs text-slate-600">Pending</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
