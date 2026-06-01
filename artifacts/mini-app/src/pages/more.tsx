import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, Settings, PieChart, History, Repeat, Wallet } from "lucide-react";

export default function MorePage() {
  const menuItems = [
    { href: "/budget", icon: Wallet, label: "Budget limit", desc: "Manage your monthly spending cap" },
    { href: "/recurring", icon: Repeat, label: "Recurring expenses", desc: "Rent, subscriptions, etc." },
    { href: "/history", icon: History, label: "Monthly history", desc: "Compare past 6 months" },
    { href: "/categories", icon: PieChart, label: "Categories breakdown", desc: "See where your money goes" },
  ];

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <header className="pt-4 pb-2">
          <h1 className="text-2xl font-bold text-foreground">More</h1>
          <p className="text-muted-foreground text-sm">Tools and insights</p>
        </header>

        <section className="space-y-3">
          <div className="grid gap-3">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <Card className="hover:bg-accent/50 transition-colors border border-border/50 cursor-pointer">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-primary/10 rounded-xl text-primary">
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{item.label}</h3>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="pt-6 border-t border-border/50">
          <div className="flex items-center justify-center p-4 text-muted-foreground text-sm gap-2">
            <Settings className="w-4 h-4" />
            <span>Preferences & Settings coming soon</span>
          </div>
        </section>
      </div>
    </Layout>
  );
}