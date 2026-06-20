import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function DriverDashboard() {
  const session = await getServerSession(authOptions);

  if (!session?.user || (session.user as any).role !== "DRIVER") {
    redirect("/login");
  }

  // Find trips for buses assigned to this driver's operator (in a real app, assign drivers to trips directly)
  // For MVP, show all upcoming trips
  const trips = await prisma.trip.findMany({
    where: {
      departureTime: { gte: new Date() },
    },
    include: {
      route: true,
      bus: true,
    },
    orderBy: { departureTime: "asc" },
  });

  return (
    <div className="container mx-auto p-4 max-w-4xl py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Driver Dashboard</h1>
        <Link href="/driver/scan">
          <Button size="lg" variant="default">📷 Open Scanner</Button>
        </Link>
      </div>

      <h2 className="text-xl font-semibold mb-4">Upcoming Trips</h2>
      <div className="grid gap-4">
        {trips.length === 0 ? (
          <p>No upcoming trips found.</p>
        ) : (
          trips.map((trip) => (
            <Card key={trip.id}>
              <CardHeader>
                <CardTitle>{trip.route.origin} to {trip.route.destination}</CardTitle>
                <CardDescription>
                  Departure: {new Date(trip.departureTime).toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p>Bus: {trip.bus.plateNumber}</p>
                <p>Status: Scheduled</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
