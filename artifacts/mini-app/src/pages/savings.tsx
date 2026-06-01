import { useState } from "react";
import { Layout } from "@/components/layout";
import { useListSavings, useCreateSavingsGoal, useUpdateSavingsGoal, useDeleteSavingsGoal, getListSavingsQueryKey } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Trash2, Plus, Loader2, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function SavingsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [savedAmount, setSavedAmount] = useState("");

  const { data: goals, isLoading } = useListSavings({
    query: { queryKey: getListSavingsQueryKey() }
  });

  const createMutation = useCreateSavingsGoal({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSavingsQueryKey() });
        setOpen(false);
        setName("");
        setTargetAmount("");
        setSavedAmount("");
        toast({ title: "Savings goal created" });
      },
      onError: () => {
        toast({ title: "Failed to create goal", variant: "destructive" });
      }
    }
  });

  const deleteMutation = useDeleteSavingsGoal({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSavingsQueryKey() });
        toast({ title: "Goal deleted" });
      }
    }
  });

  const updateMutation = useUpdateSavingsGoal({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSavingsQueryKey() });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount) return;
    createMutation.mutate({ 
      data: { 
        name, 
        targetAmount: Number(targetAmount), 
        savedAmount: savedAmount ? Number(savedAmount) : 0 
      } 
    });
  };

  const handleAddFunds = (id: number, currentSaved: number, amount: number) => {
    updateMutation.mutate({ id, data: { savedAmount: currentSaved + amount } });
  };

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <header className="pt-4 pb-2 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Savings</h1>
            <p className="text-muted-foreground text-sm">Track your goals</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground">
                <Plus className="w-5 h-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] w-[90%] rounded-2xl">
              <DialogHeader>
                <DialogTitle>New Savings Goal</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Goal Name</Label>
                  <Input 
                    id="name" 
                    placeholder="Emergency Fund, Vacation..." 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="target">Target Amount</Label>
                  <Input 
                    id="target" 
                    type="number" 
                    placeholder="10000" 
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="saved">Already Saved (Optional)</Label>
                  <Input 
                    id="saved" 
                    type="number" 
                    placeholder="0" 
                    value={savedAmount}
                    onChange={(e) => setSavedAmount(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Create Goal
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <section className="space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4 h-32 bg-muted/50"></CardContent>
                </Card>
              ))}
            </div>
          ) : goals?.length === 0 ? (
            <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed border-border/50">
              <Target className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground text-sm">No savings goals yet.</p>
              <Button variant="link" onClick={() => setOpen(true)} className="mt-2 text-primary">Create your first goal</Button>
            </div>
          ) : (
            goals?.map((goal) => {
              const progress = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
              const isCompleted = progress >= 100;
              
              return (
                <Card key={goal.id} className="border border-border/50 shadow-sm overflow-hidden">
                  <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
                    <CardTitle className="text-base">{goal.name}</CardTitle>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => deleteMutation.mutate({ id: goal.id })}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 space-y-3">
                    <div className="flex justify-between items-end text-sm">
                      <span className="font-bold text-lg text-primary">{formatCurrency(goal.savedAmount)}</span>
                      <span className="text-muted-foreground">of {formatCurrency(goal.targetAmount)}</span>
                    </div>
                    
                    <Progress value={progress} className="h-2.5" indicatorClassName={isCompleted ? "bg-emerald-500" : "bg-primary"} />
                    
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-xs font-medium text-muted-foreground">{progress}% achieved</span>
                      {!isCompleted && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="h-7 text-xs rounded-full" onClick={() => handleAddFunds(goal.id, goal.savedAmount, 100)}>
                            +100
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs rounded-full" onClick={() => handleAddFunds(goal.id, goal.savedAmount, 500)}>
                            +500
                          </Button>
                        </div>
                      )}
                      {isCompleted && <span className="text-xs font-bold text-emerald-600">Goal Reached!</span>}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </section>
      </div>
    </Layout>
  );
}