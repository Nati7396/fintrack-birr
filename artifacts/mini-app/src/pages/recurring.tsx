import { useState } from "react";
import { Layout } from "@/components/layout";
import { useListRecurring, useCreateRecurring, useDeleteRecurring, getListRecurringQueryKey } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, Loader2, CalendarClock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

export default function RecurringPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Housing");
  const [dayOfMonth, setDayOfMonth] = useState("1");

  const categories = ["Housing", "Transport", "Subscriptions", "Insurance", "Other"];

  const { data: recurring, isLoading } = useListRecurring({
    query: { queryKey: getListRecurringQueryKey() }
  });

  const createMutation = useCreateRecurring({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRecurringQueryKey() });
        setOpen(false);
        setLabel("");
        setAmount("");
        setDayOfMonth("1");
        toast({ title: "Recurring expense added" });
      },
      onError: () => {
        toast({ title: "Failed to add expense", variant: "destructive" });
      }
    }
  });

  const deleteMutation = useDeleteRecurring({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRecurringQueryKey() });
        toast({ title: "Recurring expense deleted" });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label || !amount || !dayOfMonth) return;
    createMutation.mutate({ 
      data: { 
        label, 
        amount: Number(amount), 
        category, 
        dayOfMonth: parseInt(dayOfMonth, 10)
      } 
    });
  };

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <header className="pt-4 pb-2 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Recurring</h1>
            <p className="text-muted-foreground text-sm">Monthly fixed expenses</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <Plus className="w-5 h-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] w-[90%] rounded-2xl">
              <DialogHeader>
                <DialogTitle>Add Recurring Expense</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="label">Description</Label>
                  <Input 
                    id="label" 
                    placeholder="Rent, Netflix, Internet..." 
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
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
                    <Label htmlFor="dayOfMonth">Day of Month</Label>
                    <Input 
                      id="dayOfMonth" 
                      type="number" 
                      min="1" max="28"
                      value={dayOfMonth}
                      onChange={(e) => setDayOfMonth(e.target.value)}
                      required
                    />
                  </div>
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
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Save Recurring
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <section className="space-y-3">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4 h-20 bg-muted/50"></CardContent>
                </Card>
              ))}
            </div>
          ) : recurring?.length === 0 ? (
            <div className="text-center py-10 bg-muted/20 rounded-xl border border-dashed border-border/50">
              <CalendarClock className="w-8 h-8 text-muted-foreground/50 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No recurring expenses set.</p>
            </div>
          ) : (
            recurring?.map((item) => (
              <Card key={item.id} className="border border-border/50 shadow-sm overflow-hidden">
                <CardContent className="p-4 flex justify-between items-center bg-card">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-center justify-center w-10 h-10 bg-secondary/10 text-secondary rounded-lg font-bold">
                      <span className="text-[10px] uppercase opacity-70 leading-tight">Day</span>
                      <span className="leading-tight">{item.dayOfMonth}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{item.label}</h3>
                      <Badge variant="secondary" className="text-[10px] px-2 py-0.5 mt-1 rounded-sm">{item.category}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-destructive">{formatCurrency(item.amount)}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => deleteMutation.mutate({ id: item.id })}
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