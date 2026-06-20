import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Package } from "lucide-react";
import { CreateParcelForm } from "./CreateParcelForm";

export default async function OperatorParcelsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || (session.user as any).role !== "OPERATOR" && (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  // Fetch all parcels with related trip info
  const parcels = await prisma.parcel.findMany({
    include: {
      trip: {
        include: { route: true, bus: true }
      }
    },
    orderBy: { createdAt: "desc" },
  });

  // Fetch future trips for the dropdown
  const upcomingTrips = await prisma.trip.findMany({
    where: { departureTime: { gte: new Date() } },
    include: { route: true, bus: true },
    orderBy: { departureTime: "asc" }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 text-white">
        <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
          <Package className="w-8 h-8 text-orange-400" />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight">Parcel Management</h1>
          <p className="text-slate-300 font-medium">Register and track customer parcels.</p>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
              <CardTitle className="text-xl font-bold text-slate-800">Register New Parcel</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <CreateParcelForm trips={upcomingTrips} />
            </CardContent>
          </Card>
        </div>
        
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
              <CardTitle className="text-xl font-bold text-slate-800">Tracking Log</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow>
                    <TableHead className="font-semibold">Tracking #</TableHead>
                    <TableHead className="font-semibold">Route & Bus</TableHead>
                    <TableHead className="font-semibold">Receiver</TableHead>
                    <TableHead className="font-semibold text-center">Status</TableHead>
                    <TableHead className="font-semibold text-right">Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parcels.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No parcels registered yet.</TableCell></TableRow>
                  ) : (
                    parcels.map((p) => (
                      <TableRow key={p.id} className="hover:bg-slate-50 transition-colors">
                        <TableCell className="font-bold text-slate-700">{p.trackingNumber}</TableCell>
                        <TableCell>
                          <div className="font-medium text-slate-800">{p.trip.route.origin} → {p.trip.route.destination}</div>
                          <div className="text-xs text-slate-500">Bus {p.trip.bus.plateNumber}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-slate-700 font-medium">{p.receiverName}</div>
                          <div className="text-xs text-slate-500">{p.receiverPhone}</div>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            p.status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                            p.status === 'IN_TRANSIT' ? 'bg-blue-100 text-blue-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {p.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-bold text-orange-600">{p.price} BWP</TableCell>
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
