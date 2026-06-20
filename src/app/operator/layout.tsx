import { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Bus, Map, CalendarRange, Package, LogOut, LayoutDashboard } from "lucide-react";

export default async function OperatorLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session?.user || (session.user.role !== "OPERATOR" && session.user.role !== "ADMIN")) {
    redirect("/login");
  }

  const navLinks = [
    { name: "Trips", href: "/operator/trips", icon: CalendarRange },
    { name: "Routes", href: "/operator/routes", icon: Map },
    { name: "Fleet", href: "/operator/buses", icon: Bus },
    { name: "Parcels", href: "/operator/parcels", icon: Package },
    { name: "Live Tracking", href: "/operator/tracking", icon: MapPinned },
    { name: "Revenue", href: "/operator/revenue", icon: TrendingUp },
  ];

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-2xl z-10 relative">
        <div className="h-20 flex items-center px-6 border-b border-slate-800">
          <h2 className="text-xl font-black text-white tracking-tight">Operator<span className="text-orange-500">Panel</span></h2>
        </div>
        <div className="flex-1 overflow-y-auto py-6 flex flex-col gap-2 px-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 ml-2">Management</div>
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link 
                key={link.name} 
                href={link.href} 
                className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 hover:text-white transition-all font-medium group"
              >
                <Icon className="w-5 h-5 text-slate-400 group-hover:text-orange-500 transition-colors" />
                {link.name}
              </Link>
            );
          })}
        </div>
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-3 bg-slate-800/50 rounded-xl mb-4">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm">
              {session.user.name?.[0]}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{session.user.name}</p>
              <p className="text-xs text-slate-400 truncate">{session.user.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-50/50 relative">
        <div className="absolute top-0 left-0 w-full h-64 bg-slate-900 pointer-events-none"></div>
        <div className="relative z-10 p-8 h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
