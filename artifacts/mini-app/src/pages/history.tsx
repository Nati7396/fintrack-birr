import { Layout } from "@/components/layout";
import { useGetMonthlyHistory, getGetMonthlyHistoryQueryKey } from "@workspace/api-client-react";
import { formatCurrency, formatMonth } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Loader2 } from "lucide-react";

export default function HistoryPage() {
  const { data: history, isLoading } = useGetMonthlyHistory(
    { months: 6 },
    { query: { queryKey: getGetMonthlyHistoryQueryKey({ months: 6 }) } }
  );

  const chartData = history ? [...history].reverse().map(h => ({
    name: formatMonth(h.month).split(' ')[0], // Just the month name
    income: h.totalIncome,
    spent: h.totalSpent,
    balance: h.balance
  })) : [];

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <header className="pt-4 pb-2">
          <h1 className="text-2xl font-bold text-foreground">History</h1>
          <p className="text-muted-foreground text-sm">Past 6 months overview</p>
        </header>

        <Card className="border border-border/50 shadow-sm pt-6">
          <CardContent>
            {isLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : chartData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No history data available
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      dy={10}
                    />
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                        color: 'hsl(var(--foreground))'
                      }}
                      cursor={{fill: 'hsl(var(--muted)/0.5)'}}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                    <Bar dataKey="income" name="Income" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={30} />
                    <Bar dataKey="spent" name="Spent" fill="#dc2626" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h3 className="font-semibold text-foreground mt-4 mb-2">Detailed View</h3>
          {isLoading ? (
            <div className="space-y-2">
              <Card className="h-16 animate-pulse bg-muted/50"></Card>
              <Card className="h-16 animate-pulse bg-muted/50"></Card>
            </div>
          ) : (
            history?.map((h) => (
              <Card key={h.month} className="border border-border/50 shadow-sm">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">{formatMonth(h.month)}</h4>
                    <div className="flex gap-3 text-xs mt-1">
                      <span className="text-emerald-600">In: {formatCurrency(h.totalIncome)}</span>
                      <span className="text-destructive">Out: {formatCurrency(h.totalSpent)}</span>
                    </div>
                  </div>
                  <div className={`font-bold ${h.balance >= 0 ? 'text-primary' : 'text-destructive'}`}>
                    {h.balance > 0 ? '+' : ''}{formatCurrency(h.balance)}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}