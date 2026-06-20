import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import MapTracker from "@/components/MapTrackerDynamic";
import { LayoutDashboard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function OperatorTrackingPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || (session.user as any).role !== "OPERATOR" && (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  // Fetch trips that have GPS coordinates
  const activeTrips = await prisma.trip.findMany({
    where: {
      currentLat: { not: null },
      currentLng: { not: null },
    },
    include: {
      route: true,
      bus: true,
    },
  });

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center gap-4 text-white shrink-0">
        <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
          <LayoutDashboard className="w-8 h-8 text-orange-400" />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight">Live Map Tracking</h1>
          <p className="text-slate-300 font-medium">Monitor your active buses in real-time.</p>
        </div>
      </div>
      
      <div className="flex-1 grid lg:grid-cols-4 gap-8 min-h-[500px]">
        <div className="lg:col-span-3 h-full">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100 h-full flex flex-col">
            <CardContent className="p-0 flex-1 relative z-0">
              <MapTracker trips={activeTrips} />
            </CardContent>
          </Card>
        </div>
        
        <div className="lg:col-span-1 h-full overflow-y-auto">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100 h-full">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
              <CardTitle className="text-xl font-bold text-slate-800">Active Fleet</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {activeTrips.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No active buses reporting location.</p>
              ) : (
                activeTrips.map(trip => (
                  <div key={trip.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-slate-800">{trip.bus.plateNumber}</span>
                      <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-1 rounded-full animate-pulse">LIVE</span>
                    </div>
                    <div className="text-sm font-medium text-slate-600 mb-1">
                      {trip.route.origin} → {trip.route.destination}
                    </div>
                    <div className="text-xs text-slate-400">
                      Updated: {trip.lastLocationUpdate ? new Date(trip.lastLocationUpdate).toLocaleTimeString() : 'Unknown'}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
