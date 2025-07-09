import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertPtoRequestSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

const formSchema = insertPtoRequestSchema.extend({
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  hours: z.number().min(1, "Hours must be at least 1"),
});

type FormData = z.infer<typeof formSchema>;

interface NewPTORequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PTOSummary {
  totalAnnual: number;
  used: number;
  pending: number;
  available: number;
}

export default function NewPTORequestModal({ isOpen, onClose }: NewPTORequestModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: summary } = useQuery<PTOSummary>({
    queryKey: ["/api/pto-summary"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "",
      startDate: "",
      endDate: "",
      hours: 8,
      reason: "",
    },
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/pto-requests", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pto-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pto-summary"] });
      toast({
        title: "Request submitted",
        description: "Your PTO request has been submitted successfully.",
      });
      onClose();
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const watchedStartDate = form.watch("startDate");
  const watchedEndDate = form.watch("endDate");
  const watchedHours = form.watch("hours");

  // Auto-calculate hours based on date range
  useEffect(() => {
    if (watchedStartDate && watchedEndDate) {
      const start = new Date(watchedStartDate);
      const end = new Date(watchedEndDate);
      
      if (end >= start) {
        const diffTime = end.getTime() - start.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        const workingDays = diffDays; // Simplified - in real app would exclude weekends
        form.setValue("hours", workingDays * 8);
      }
    }
  }, [watchedStartDate, watchedEndDate, form]);

  const onSubmit = (data: FormData) => {
    createRequestMutation.mutate(data);
  };

  const remainingAfterRequest = (summary?.available || 0) - watchedHours;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-slate-900">
            New PTO Request
          </DialogTitle>
          <DialogDescription>
            Submit a new paid time off request with your preferred dates and details
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="type">Request Type</Label>
            <Select onValueChange={(value) => form.setValue("type", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select request type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vacation">Vacation</SelectItem>
                <SelectItem value="sick">Sick Leave</SelectItem>
                <SelectItem value="personal">Personal Day</SelectItem>
                <SelectItem value="family_emergency">Family Emergency</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.type && (
              <p className="text-sm text-destructive">{form.formState.errors.type.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                {...form.register("startDate")}
              />
              {form.formState.errors.startDate && (
                <p className="text-sm text-destructive">{form.formState.errors.startDate.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                {...form.register("endDate")}
              />
              {form.formState.errors.endDate && (
                <p className="text-sm text-destructive">{form.formState.errors.endDate.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hours">Total Hours</Label>
            <Input
              id="hours"
              type="number"
              step="0.5"
              {...form.register("hours", { valueAsNumber: true })}
            />
            <p className="text-sm text-slate-500">
              Hours will be automatically calculated based on dates
            </p>
            {form.formState.errors.hours && (
              <p className="text-sm text-destructive">{form.formState.errors.hours.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason (Optional)</Label>
            <Textarea
              id="reason"
              rows={3}
              placeholder="Provide additional details about your request..."
              {...form.register("reason")}
            />
          </div>

          <Card className="bg-slate-50">
            <CardContent className="pt-4">
              <h4 className="text-sm font-medium text-slate-900 mb-3">Request Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Current Available PTO:</span>
                  <span className="font-medium text-slate-900">{summary?.available || 0} hours</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Requested Hours:</span>
                  <span className="font-medium text-slate-900">{watchedHours || 0} hours</span>
                </div>
                <hr className="border-slate-200" />
                <div className="flex justify-between">
                  <span className="text-slate-600">Remaining After Request:</span>
                  <span className={`font-medium ${remainingAfterRequest < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                    {remainingAfterRequest} hours
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex space-x-3 pt-4">
            <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-brand-500 hover:bg-brand-600"
              disabled={createRequestMutation.isPending}
            >
              {createRequestMutation.isPending ? "Submitting..." : "Submit Request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
