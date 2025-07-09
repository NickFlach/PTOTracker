import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { User } from "@shared/schema";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

const settingsSchema = z.object({
  annualPtoHours: z.number().min(1, "Annual PTO hours must be at least 1"),
  resetDate: z.string().min(1, "Reset date is required"),
  autoReset: z.boolean(),
  emailNotifications: z.boolean(),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

interface PTOSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PTOSettingsModal({ isOpen, onClose }: PTOSettingsModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: user } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const form = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      annualPtoHours: user?.annualPtoHours || 160,
      resetDate: user?.resetDate || "2024-01-01",
      autoReset: user?.autoReset ?? true,
      emailNotifications: user?.emailNotifications ?? true,
    },
  });

  // Update form when user data changes
  useEffect(() => {
    if (user) {
      form.reset({
        annualPtoHours: user.annualPtoHours,
        resetDate: user.resetDate,
        autoReset: user.autoReset,
        emailNotifications: user.emailNotifications,
      });
    }
  }, [user, form]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: SettingsFormData) => {
      const response = await apiRequest("PATCH", "/api/pto-settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pto-summary"] });
      toast({
        title: "Settings updated",
        description: "Your PTO settings have been updated successfully.",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetBalanceMutation = useMutation({
    mutationFn: async () => {
      // This would reset the PTO balance by updating used hours to 0
      // In a real app, this might be a separate endpoint
      const response = await apiRequest("PATCH", "/api/pto-settings", {
        annualPtoHours: form.getValues("annualPtoHours"),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pto-summary"] });
      toast({
        title: "Balance reset",
        description: "Your PTO balance has been reset.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SettingsFormData) => {
    updateSettingsMutation.mutate(data);
  };

  const handleResetBalance = () => {
    if (confirm("Are you sure you want to reset your PTO balance? Any unused PTO will be lost.")) {
      resetBalanceMutation.mutate();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-slate-900">
            PTO Settings
          </DialogTitle>
          <DialogDescription>
            Configure your PTO allocation and automatic reset preferences
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="annualPtoHours">Annual PTO Allocation</Label>
            <Input
              id="annualPtoHours"
              type="number"
              {...form.register("annualPtoHours", { valueAsNumber: true })}
            />
            <p className="text-sm text-slate-500">
              Total PTO hours allocated per year
            </p>
            {form.formState.errors.annualPtoHours && (
              <p className="text-sm text-destructive">
                {form.formState.errors.annualPtoHours.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="resetDate">Annual Reset Date</Label>
            <Input
              id="resetDate"
              type="date"
              {...form.register("resetDate")}
            />
            <p className="text-sm text-slate-500">
              Date when PTO balance resets annually
            </p>
            {form.formState.errors.resetDate && (
              <p className="text-sm text-destructive">
                {form.formState.errors.resetDate.message}
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="autoReset"
                checked={form.watch("autoReset")}
                onCheckedChange={(checked) => form.setValue("autoReset", !!checked)}
              />
              <Label htmlFor="autoReset" className="text-sm">
                Enable automatic annual reset
              </Label>
            </div>
            <p className="text-sm text-slate-500 ml-6">
              Automatically reset PTO balance on the specified date
            </p>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="emailNotifications"
                checked={form.watch("emailNotifications")}
                onCheckedChange={(checked) => form.setValue("emailNotifications", !!checked)}
              />
              <Label htmlFor="emailNotifications" className="text-sm">
                Email notifications for PTO updates
              </Label>
            </div>
          </div>

          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="pt-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="text-amber-600 mt-0.5 h-5 w-5" />
                <div>
                  <h4 className="text-sm font-medium text-amber-800">Reset PTO Balance</h4>
                  <p className="text-sm text-amber-700 mt-1">
                    This will reset your current PTO balance to the annual allocation. 
                    Any unused PTO will be lost.
                  </p>
                  <Button
                    type="button"
                    onClick={handleResetBalance}
                    disabled={resetBalanceMutation.isPending}
                    className="mt-3 text-sm bg-amber-600 text-white hover:bg-amber-700"
                  >
                    {resetBalanceMutation.isPending ? "Resetting..." : "Reset Balance Now"}
                  </Button>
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
              disabled={updateSettingsMutation.isPending}
            >
              {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
