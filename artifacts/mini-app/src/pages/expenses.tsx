import { useState } from "react";
import { Layout } from "@/components/layout";
import { useListExpenses, useCreateExpense, useDeleteExpense, getListExpensesQueryKey } from "@workspace/api-client-react";
import { getCurrentMonthStr, formatCurrency } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

export default function ExpensesPage() {
  const currentMonth = getCurrentMonthStr();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");

  const categories = ["Food", "Transport", "Shopping", "Housing", "Entertainment", "Health", "Other"];

  const { data: expenses, isLoading } = useListExpenses(
    { month: currentMonth },
    { query: { queryKey: getListExpensesQueryKey({ month: currentMonth }) } }
  );

  const createMutation = useCreateExpense({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListExpensesQueryKey({ month: currentMonth }) });
        setOpen(false);
        setLabel("");
        setAmount("");
        toast({ title: "Expense added successfully" });
      },
      onError: () => {
        toast({ title: "Failed to add expense", variant: "destructive" });
      }
    }
  });

  const deleteMutation = useDeleteExpense({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListExpensesQueryKey({ month: currentMonth }) });
        toast({ title: "Expense deleted" });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label || !amount || !category) return;
    createMutation.mutate({ data: { label, amount: Number(amount), category, month: currentMonth } });
  };

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <header className="pt-4 pb-2 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Expenses</h1>
            <p className="text-muted-foreground text-sm">Money spent this month</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="rounded-full bg-destructive hover:bg-destructive/90 text-white">
                <Plus className="w-5 h-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] w-[90%] rounded-2xl">
              <DialogHeader>
                <DialogTitle>Add Expense</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="label">What did you buy?</Label>
                  <Input 
                    id="label" 
                    placeholder="Coffee, Taxi, etc." 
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
                <div className="space-y-2">
                  <Label>Category</Label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((c) => (
                      <Badge 
                        key={c}
                        variant={category === c ? "default" : "outline"}
                        className="cursor-pointer px-3 py-1 text-sm rounded-full"
                        onClick={() => setCategory(c)}
                      >
                        {c}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Button type="submit" className="w-full bg-destructive hover:bg-destructive/90 text-white" disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Save Expense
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
                  <CardContent className="p-4 h-20 bg-muted/50"></CardContent>
                </Card>
              ))}
            </div>
          ) : expenses?.length === 0 ? (
            <div className="text-center py-10 bg-muted/20 rounded-xl border border-dashed border-border/50">
              <p className="text-muted-foreground text-sm">No expenses recorded this month.</p>
            </div>
          ) : (
            expenses?.map((expense) => (
              <Card key={expense.id} className="border border-border/50 shadow-sm overflow-hidden">
                <CardContent className="p-4 flex justify-between items-center bg-card">
                  <div className="flex flex-col items-start">
                    <h3 className="font-semibold text-foreground">{expense.label}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-[10px] px-2 py-0.5 rounded-sm">{expense.category}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(expense.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-destructive">{formatCurrency(expense.amount)}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => deleteMutation.mutate({ id: expense.id })}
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