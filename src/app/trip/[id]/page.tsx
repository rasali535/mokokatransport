import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SeatSelector } from "./SeatSelector";
import { format } from "date-fns";

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      route: true,
      bus: true,
      bookings: true,
    },
  });

  if (!trip) {
    notFound();
  }

  const bookedSeats = trip.bookings.map((b) => b.seatNumber);

  return (
    <div className="container mx-auto p-4 max-w-4xl py-8">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-3xl">Trip Details</CardTitle>
          <CardDescription>
            {trip.route.origin} to {trip.route.destination}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Departure</p>
            <p className="font-medium">{format(new Date(trip.departureTime), "PPP p")}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Bus</p>
            <p className="font-medium">{trip.bus.plateNumber}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Price</p>
            <p className="font-medium text-xl">{trip.price} BWP</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Select a Seat</CardTitle>
          <CardDescription>Click on an available seat to book it.</CardDescription>
        </CardHeader>
        <CardContent>
          <SeatSelector 
            tripId={trip.id} 
            capacity={trip.bus.capacity} 
            bookedSeats={bookedSeats} 
            price={trip.price} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
