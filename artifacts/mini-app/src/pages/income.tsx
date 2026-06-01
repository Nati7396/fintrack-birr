import { useState } from "react";
import { Layout } from "@/components/layout";
import { useListIncome, useCreateIncome, useDeleteIncome, getListIncomeQueryKey } from "@workspace/api-client-react";
import { getCurrentMonthStr, formatCurrency } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function IncomePage() {
  const currentMonth = getCurrentMonthStr();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");

  const { data: incomes, isLoading } = useListIncome(
    { month: currentMonth },
    { query: { queryKey: getListIncomeQueryKey({ month: currentMonth }) } }
  );

  const createMutation = useCreateIncome({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIncomeQueryKey({ month: currentMonth }) });
        setOpen(false);
        setLabel("");
        setAmount("");
        toast({ title: "Income added successfully" });
      },
      onError: () => {
        toast({ title: "Failed to add income", variant: "destructive" });
      }
    }
  });

  const deleteMutation = useDeleteIncome({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIncomeQueryKey({ month: currentMonth }) });
        toast({ title: "Income deleted" });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label || !amount) return;
    createMutation.mutate({ data: { label, amount: Number(amount), month: currentMonth } });
  };

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <header className="pt-4 pb-2 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Income</h1>
            <p className="text-muted-foreground text-sm">Money coming in this month</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="w-5 h-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] w-[90%] rounded-2xl">
              <DialogHeader>
                <DialogTitle>Add Income</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="label">Source</Label>
                  <Input 
                    id="label" 
                    placeholder="Salary, Freelance, etc." 
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input 
                    id="amount" 
                    type="number" 
                    placeholder="0.00" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Save Income
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <section className="space-y-3">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4 h-16 bg-muted/50"></CardContent>
                </Card>
              ))}
            </div>
          ) : incomes?.length === 0 ? (
            <div className="text-center py-10 bg-muted/20 rounded-xl border border-dashed border-border/50">
              <p className="text-muted-foreground text-sm">No income recorded this month.</p>
            </div>
          ) : (
            incomes?.map((income) => (
              <Card key={income.id} className="border border-border/50 shadow-sm overflow-hidden">
                <CardContent className="p-4 flex justify-between items-center bg-card">
                  <div>
                    <h3 className="font-semibold text-foreground">{income.label}</h3>
                    <p className="text-xs text-muted-foreground">
                      {new Date(income.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-emerald-600">{formatCurrency(income.amount)}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => deleteMutation.mutate({ id: income.id })}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </section>
      </div>
    </Layout>
  );
}