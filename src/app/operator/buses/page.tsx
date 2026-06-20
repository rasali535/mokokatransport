import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreateBusForm } from "./CreateBusForm";
import { Bus } from "lucide-react";

export default async function OperatorBusesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || (session.user as any).role !== "OPERATOR" && (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const buses = await prisma.bus.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 text-white">
        <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
          <Bus className="w-8 h-8 text-orange-400" />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight">Fleet Management</h1>
          <p className="text-slate-300 font-medium">Register and monitor your buses.</p>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
              <CardTitle className="text-xl font-bold text-slate-800">Register New Bus</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <CreateBusForm />
            </CardContent>
          </Card>
        </div>
        
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-xl bg-white rounded-3xl overflow-hidden ring-1 ring-slate-100">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
              <CardTitle className="text-xl font-bold text-slate-800">Existing Fleet</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow>
                    <TableHead className="font-semibold">Plate Number</TableHead>
                    <TableHead className="font-semibold text-right">Capacity (Seats)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {buses.length === 0 ? (
                    <TableRow><TableCell colSpan={2} className="text-center py-8 text-slate-500">No buses found.</TableCell></TableRow>
                  ) : (
                    buses.map((b) => (
                      <TableRow key={b.id} className="hover:bg-slate-50 transition-colors">
                        <TableCell className="font-bold text-slate-700">{b.plateNumber}</TableCell>
                        <TableCell className="text-right text-slate-600">{b.capacity}</TableCell>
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
