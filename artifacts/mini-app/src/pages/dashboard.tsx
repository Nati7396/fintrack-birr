import { Layout } from "@/components/layout";
import { useGetMonthlySummary, getGetMonthlySummaryQueryKey } from "@workspace/api-client-react";
import { getCurrentMonthStr, formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ArrowDownCircle, ArrowUpCircle, Wallet } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const currentMonth = getCurrentMonthStr();
  const { data: summary, isLoading } = useGetMonthlySummary(
    { month: currentMonth },
    { query: { queryKey: getGetMonthlySummaryQueryKey({ month: currentMonth }) } }
  );

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <header className="pt-4 pb-2">
          <h1 className="text-2xl font-bold text-foreground">FinTrack ብር</h1>
          <p className="text-muted-foreground text-sm">Your personal finance companion</p>
        </header>

        <section className="space-y-4">
          <Card className="bg-primary/10 border-primary/20 shadow-none">
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center space-y-2">
                <span className="text-sm font-medium text-primary">Current Balance</span>
                {isLoading ? (
                  <Skeleton className="h-10 w-40" />
                ) : (
                  <span className="text-4xl font-bold text-foreground tracking-tight">
                    {formatCurrency(summary?.balance || 0)}
                  </span>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="flex flex-col items-center p-3 bg-card rounded-xl border border-border/50">
                  <div className="flex items-center text-emerald-600 mb-1">
                    <ArrowDownCircle className="w-4 h-4 mr-1" />
                    <span className="text-xs font-medium uppercase tracking-wider">Income</span>
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-6 w-20" />
                  ) : (
                    <span className="font-semibold">{formatCurrency(summary?.totalIncome || 0)}</span>
                  )}
                </div>
                
                <div className="flex flex-col items-center p-3 bg-card rounded-xl border border-border/50">
                  <div className="flex items-center text-destructive mb-1">
                    <ArrowUpCircle className="w-4 h-4 mr-1" />
                    <span className="text-xs font-medium uppercase tracking-wider">Spent</span>
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-6 w-20" />
                  ) : (
                    <span className="font-semibold">{formatCurrency(summary?.totalSpent || 0)}</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : summary?.budgetLimit ? (
            <Card className="shadow-sm border-border/50">
              <CardContent className="p-4">
                <div className="flex justify-between items-end mb-2">
                  <div>
                    <span className="text-sm font-medium text-muted-foreground">Monthly Budget</span>
                    <div className="font-semibold text-foreground mt-0.5">
                      {formatCurrency(summary.totalSpent)} / {formatCurrency(summary.budgetLimit)}
                    </div>
                  </div>
                  <span className={`text-sm font-bold ${summary.budgetWarning ? 'text-destructive' : 'text-primary'}`}>
                    {Math.round(summary.budgetUsedPercent || 0)}%
                  </span>
                </div>
                <Progress 
                  value={summary.budgetUsedPercent || 0} 
                  className="h-2 bg-muted" 
                  indicatorClassName={summary.budgetWarning ? "bg-destructive" : "bg-primary"}
                />
                {summary.budgetWarning && (
                  <p className="text-xs text-destructive mt-2 font-medium">You are nearing your budget limit!</p>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-sm border-dashed border-2 bg-transparent">
              <CardContent className="p-4 flex flex-col items-center text-center">
                <Wallet className="w-8 h-8 text-muted-foreground mb-2 opacity-50" />
                <p className="text-sm text-muted-foreground mb-3">Set a budget to track your spending</p>
                <Link href="/budget">
                  <Button variant="outline" size="sm" className="rounded-full">Set Budget</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Link href="/income" className="w-full">
              <Button className="w-full rounded-xl h-14 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                <ArrowDownCircle className="w-5 h-5 mr-2" />
                Add Income
              </Button>
            </Link>
            <Link href="/expenses" className="w-full">
              <Button className="w-full rounded-xl h-14 bg-destructive hover:bg-destructive/90 text-white shadow-md">
                <ArrowUpCircle className="w-5 h-5 mr-2" />
                Add Expense
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </Layout>
  );
}
