import { Layout } from "@/components/layout";
import { useGetCategorySummary, getGetCategorySummaryQueryKey } from "@workspace/api-client-react";
import { getCurrentMonthStr, formatCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Loader2 } from "lucide-react";

export default function CategoriesPage() {
  const currentMonth = getCurrentMonthStr();
  
  const { data: categories, isLoading } = useGetCategorySummary(
    { month: currentMonth },
    { query: { queryKey: getGetCategorySummaryQueryKey({ month: currentMonth }) } }
  );

  const COLORS = [
    'hsl(var(--chart-1))', 
    'hsl(var(--chart-2))', 
    'hsl(var(--chart-3))', 
    'hsl(var(--chart-4))', 
    'hsl(var(--chart-5))',
    '#dc2626', '#059669', '#2563eb'
  ];

  const chartData = categories?.map(c => ({
    name: c.category,
    value: c.total,
    percent: c.percent
  })) || [];

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <header className="pt-4 pb-2">
          <h1 className="text-2xl font-bold text-foreground">Categories</h1>
          <p className="text-muted-foreground text-sm">Where your money goes</p>
        </header>

        <Card className="border border-border/50 shadow-sm pt-4">
          <CardContent>
            {isLoading ? (
              <div className="h-[250px] flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : chartData.length === 0 ? (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No expenses this month
              </div>
            ) : (
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                        color: 'hsl(var(--foreground))'
                      }}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-3">
          {isLoading ? (
            <div className="space-y-2">
              <Card className="h-12 animate-pulse bg-muted/50"></Card>
              <Card className="h-12 animate-pulse bg-muted/50"></Card>
            </div>
          ) : (
            categories?.map((cat, index) => (
              <Card key={cat.category} className="border border-border/50 shadow-sm">
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                    />
                    <div>
                      <h4 className="font-semibold text-sm">{cat.category}</h4>
                      <p className="text-xs text-muted-foreground">{cat.count} items</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm">{formatCurrency(cat.total)}</div>
                    <div className="text-xs text-muted-foreground">{Math.round(cat.percent)}%</div>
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