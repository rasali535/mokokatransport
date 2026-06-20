import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { format } from "date-fns";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ origin?: string; destination?: string; date?: string }>;
}) {
  const { origin, destination, date } = await searchParams;

  // SQLite doesn't support case-insensitive Prisma contains, so we fetch all and filter in JS
  const allTrips = await prisma.trip.findMany({
    include: {
      route: true,
      bus: true,
      _count: {
        select: { bookings: true },
      },
    },
  });

  const searchOrigin = (origin || "").toLowerCase().trim();
  const searchDest = (destination || "").toLowerCase().trim();

  const trips = allTrips.filter((t) => {
    // Construct the full ordered path of the route
    const stopsList = [
      t.route.origin.toLowerCase().trim(),
      ...(t.route.intermediateStops ? t.route.intermediateStops.split(",").map(s => s.toLowerCase().trim()) : []),
      t.route.destination.toLowerCase().trim()
    ];

    let originIndex = -1;
    let destIndex = -1;

    // Find the first index that matches the origin search
    if (searchOrigin) {
      originIndex = stopsList.findIndex(stop => stop.includes(searchOrigin));
    } else {
      originIndex = 0; // if no origin provided, start from beginning
    }

    // Find the first index AFTER the origin that matches the destination search
    if (searchDest) {
      destIndex = stopsList.findIndex((stop, i) => stop.includes(searchDest) && i > originIndex);
    } else {
      destIndex = stopsList.length - 1; // if no dest provided, match anything after origin
    }

    // Trip is valid if both were found and origin comes before destination
    return originIndex !== -1 && destIndex !== -1 && originIndex < destIndex;
  });

  return (
    <div className="container mx-auto p-4 max-w-4xl py-8">
      <div className="flex items-center mb-6 gap-4">
        <Link href="/">
          <Button variant="outline">← Back</Button>
        </Link>
        <h1 className="text-2xl font-bold">
          Search Results: {origin} to {destination}
        </h1>
      </div>

      <div className="grid gap-4">
        {trips.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No trips found for this route.
            </CardContent>
          </Card>
        ) : (
          trips.map((trip) => (
            <Card key={trip.id} className="overflow-hidden">
              <div className="flex flex-col sm:flex-row items-center justify-between p-6 gap-4">
                <div className="grid gap-1 flex-1">
                  <div className="text-lg font-bold">
                    {format(new Date(trip.departureTime), "h:mm a")} - {trip.route.origin} to {trip.route.destination}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Date: {format(new Date(trip.departureTime), "PPP")}
                  </div>
                  <div className="text-sm">
                    Bus: {trip.bus.plateNumber} • Seats available: {trip.bus.capacity - trip._count.bookings} / {trip.bus.capacity}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-2xl font-bold">{trip.price} BWP</div>
                  <Link href={`/trip/${trip.id}`}>
                    <Button>Select Seats</Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
