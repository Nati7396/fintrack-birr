import { Link, useLocation } from "wouter";
import { Home, ArrowDownCircle, ArrowUpCircle, Target, Menu } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Dashboard" },
    { href: "/income", icon: ArrowDownCircle, label: "Income" },
    { href: "/expenses", icon: ArrowUpCircle, label: "Expenses" },
    { href: "/savings", icon: Target, label: "Savings" },
    { href: "/more", icon: Menu, label: "More" },
  ];

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-[430px] mx-auto bg-background text-foreground relative overflow-hidden shadow-2xl">
      <main className="flex-1 overflow-y-auto pb-20 no-scrollbar">
        {children}
      </main>

      <nav className="absolute bottom-0 left-0 right-0 bg-card/90 backdrop-blur-md border-t border-border/50 pb-safe">
        <div className="flex items-center justify-around p-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            
            return (
              <Link key={item.href} href={item.href} className="flex flex-col items-center justify-center p-2 min-w-[64px]">
                <div className={cn(
                  "p-1.5 rounded-full mb-1 transition-all duration-300",
                  isActive ? "bg-primary text-primary-foreground scale-110" : "text-muted-foreground"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={cn(
                  "text-[10px] font-medium transition-colors",
                  isActive ? "text-primary font-bold" : "text-muted-foreground"
                )}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
