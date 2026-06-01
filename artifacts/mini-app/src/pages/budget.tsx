import { Layout } from "@/components/layout";
import { useGetBudget, useUpsertBudget, getGetBudgetQueryKey } from "@workspace/api-client-react";
import { getCurrentMonthStr, formatCurrency } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Wallet } from "lucide-react";

export default function BudgetPage() {
  const currentMonth = getCurrentMonthStr();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: budget, isLoading } = useGetBudget({
    query: { queryKey: getGetBudgetQueryKey() }
  });

  const [limit, setLimit] = useState("");

  useEffect(() => {
    if (budget?.monthlyLimit) {
      setLimit(budget.monthlyLimit.toString());
    }
  }, [budget]);

  const upsertMutation = useUpsertBudget({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetBudgetQueryKey() });
        toast({ title: "Budget updated successfully" });
      },
      onError: () => {
        toast({ title: "Failed to update budget", variant: "destructive" });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!limit) return;
    upsertMutation.mutate({ data: { monthlyLimit: Number(limit), month: currentMonth } });
  };

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <header className="pt-4 pb-2">
          <h1 className="text-2xl font-bold text-foreground">Monthly Budget</h1>
          <p className="text-muted-foreground text-sm">Set your spending limit</p>
        </header>

        <Card className="border border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              Budget Limit
            </CardTitle>
            <CardDescription>
              Set a limit to receive warnings when you approach 80% of your budget.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-20 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="limit">Monthly Limit (ብር)</Label>
                  <Input 
                    id="limit" 
                    type="number" 
                    placeholder="10000" 
                    value={limit}
                    onChange={(e) => setLimit(e.target.value)}
                    required
                    className="text-lg"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={upsertMutation.isPending}>
                  {upsertMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Save Budget
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}