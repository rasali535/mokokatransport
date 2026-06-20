import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreateRouteForm } from "./CreateRouteForm";
import { Map } from "lucide-react";

export default async function OperatorRoutesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || (session.user as any).role !== "OPERATOR" && (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const routes = await prisma.route.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 text-white">
        <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
          <Map className="w-8 h-8 text-orange-400" />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight">Route Management</h1>
          <p className="text-slate-300 font-medium">Define destinations and intermediate stops.</p>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
              <CardTitle className="text-xl font-bold text-slate-800">Add New Route</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <CreateRouteForm />
            </CardContent>
          </Card>
        </div>
        
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
              <CardTitle className="text-xl font-bold text-slate-800">Existing Routes</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow>
                    <TableHead className="font-semibold">Route</TableHead>
                    <TableHead className="font-semibold">Stops</TableHead>
                    <TableHead className="font-semibold text-center">Distance</TableHead>
                    <TableHead className="font-semibold text-right">Base Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {routes.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-8 text-slate-500">No routes found. Create your first route!</TableCell></TableRow>
                  ) : (
                    routes.map((r) => (
                      <TableRow key={r.id} className="hover:bg-slate-50 transition-colors">
                        <TableCell className="font-bold text-slate-700">{r.origin} → {r.destination}</TableCell>
                        <TableCell className="text-sm text-slate-500 max-w-[200px] truncate" title={r.intermediateStops || "None"}>
                          {r.intermediateStops ? r.intermediateStops.split(",").join(" → ") : "Direct"}
                        </TableCell>
                        <TableCell className="text-center text-slate-600">{r.distance} km</TableCell>
                        <TableCell className="text-right font-bold text-orange-600">{r.basePrice} BWP</TableCell>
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
