import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreateTripForm } from "./CreateTripForm";
import { format } from "date-fns";
import { CalendarRange } from "lucide-react";

export default async function OperatorTripsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || (session.user as any).role !== "OPERATOR" && (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const trips = await prisma.trip.findMany({
    include: { route: true, bus: true, _count: { select: { bookings: true } } },
    orderBy: { departureTime: "desc" },
  });

  const routes = await prisma.route.findMany();
  const buses = await prisma.bus.findMany();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 text-white">
        <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
          <CalendarRange className="w-8 h-8 text-orange-400" />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight">Trip Management</h1>
          <p className="text-slate-300 font-medium">Schedule and monitor active bus trips.</p>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
              <CardTitle className="text-xl font-bold text-slate-800">Schedule New Trip</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <CreateTripForm routes={routes} buses={buses} />
            </CardContent>
          </Card>
        </div>
        
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
              <CardTitle className="text-xl font-bold text-slate-800">Existing Trips</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow>
                    <TableHead className="font-semibold">Route</TableHead>
                    <TableHead className="font-semibold">Departure</TableHead>
                    <TableHead className="font-semibold">Bus</TableHead>
                    <TableHead className="font-semibold text-center">Load</TableHead>
                    <TableHead className="font-semibold text-right">Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trips.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No trips found. Schedule one today!</TableCell></TableRow>
                  ) : (
                    trips.map((t) => (
                      <TableRow key={t.id} className="hover:bg-slate-50 transition-colors">
                        <TableCell className="font-medium text-slate-700">{t.route.origin} → {t.route.destination}</TableCell>
                        <TableCell>
                          <div className="font-semibold text-slate-800">{format(new Date(t.departureTime), "MMM do, yyyy")}</div>
                          <div className="text-xs text-slate-500">{format(new Date(t.departureTime), "h:mm a")}</div>
                        </TableCell>
                        <TableCell className="text-slate-600">{t.bus.plateNumber}</TableCell>
                        <TableCell className="text-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${t._count.bookings === t.bus.capacity ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {t._count.bookings} / {t.bus.capacity}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-bold text-orange-600">{t.price} BWP</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
