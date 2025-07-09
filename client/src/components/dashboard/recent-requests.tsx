import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import { PtoRequest } from "@shared/schema";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function RecentRequests() {
  const { data: requests, isLoading } = useQuery<PtoRequest[]>({
    queryKey: ["/api/pto-requests"],
  });

  const recentRequests = requests?.slice(0, 3) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-100 text-emerald-600";
      case "pending":
        return "bg-amber-100 text-amber-600";
      case "denied":
        return "bg-red-100 text-red-600";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (start.getTime() === end.getTime()) {
      return format(start, "MMM d, yyyy");
    }
    
    return `${format(start, "MMM d")}-${format(end, "d, yyyy")}`;
  };

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-900">
          Recent Requests
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-3 h-3 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-6 w-16 rounded" />
              </div>
            ))}
          </>
        ) : recentRequests.length > 0 ? (
          <>
            {recentRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    request.status === "approved" ? "bg-emerald-500" :
                    request.status === "pending" ? "bg-amber-500" : "bg-red-500"
                  }`}></div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 capitalize">
                      {request.type.replace("_", " ")}
                    </p>
                    <p className="text-xs text-slate-600">
                      {formatDateRange(request.startDate, request.endDate)}
                    </p>
                  </div>
                </div>
                <Badge className={`text-xs font-medium ${getStatusColor(request.status)} border-0`}>
                  {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                </Badge>
              </div>
            ))}
            <Button variant="ghost" className="w-full text-brand-500 hover:text-brand-600">
              View all requests <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-slate-500">No PTO requests yet</p>
            <p className="text-sm text-slate-400">Your requests will appear here</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
