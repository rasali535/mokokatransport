import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import QRCode from "react-qr-code";
import { format } from "date-fns";
import { MapPin, CalendarDays, BusFront, CheckCircle2 } from "lucide-react";

export default async function TicketsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/login");
  }

  const bookings = await prisma.booking.findMany({
    where: { passenger: { email: session.user.email } },
    include: {
      trip: {
        include: {
          route: true,
          bus: true,
        },
      },
      ticket: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-4xl">
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Your Digital Tickets</h1>
          <p className="text-slate-500 mt-2 text-lg">Present your QR code to the driver upon boarding.</p>
        </div>

        {bookings.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-300 bg-transparent shadow-none">
            <CardContent className="py-16 text-center text-slate-500 flex flex-col items-center">
              <BusFront className="w-16 h-16 text-slate-300 mb-4" />
              <p className="text-xl font-semibold text-slate-600">You haven't booked any trips yet.</p>
              <p className="text-sm mt-1">Head back to the home page to find your next adventure.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2">
            {bookings.map((booking) => (
              <div key={booking.id} className="relative group">
                <Card className="overflow-hidden border-0 shadow-xl rounded-3xl bg-white transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 relative">
                  
                  {/* Top Color Banner */}
                  <div className="h-24 bg-gradient-to-br from-blue-600 to-indigo-700 p-6 flex flex-col justify-end relative">
                    {/* Fake perforations */}
                    <div className="absolute -bottom-2 left-0 w-full flex justify-between px-4">
                      <div className="w-4 h-4 bg-slate-50 rounded-full"></div>
                      <div className="w-4 h-4 bg-slate-50 rounded-full"></div>
                    </div>
                    
                    <div className="flex justify-between items-end text-white z-10">
                      <div>
                        <p className="text-blue-100 text-xs font-semibold uppercase tracking-wider mb-1">Route</p>
                        <h2 className="text-2xl font-bold leading-none">{booking.trip.route.origin} → {booking.trip.route.destination}</h2>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-0">
                    <div className="flex flex-col items-center p-8 border-b border-dashed border-slate-200 relative">
                      <div className="absolute left-[-12px] bottom-[-12px] w-6 h-6 bg-slate-50 rounded-full"></div>
                      <div className="absolute right-[-12px] bottom-[-12px] w-6 h-6 bg-slate-50 rounded-full"></div>
                      
                      {/* QR Code Section */}
                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-6">
                        {booking.qrCode ? (
                          <QRCode value={booking.qrCode} size={160} className="rounded-md" />
                        ) : (
                          <div className="w-[160px] h-[160px] flex items-center justify-center bg-slate-100 text-slate-400 rounded-md">
                            No QR
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-1.5 rounded-full font-semibold text-sm">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Valid Ticket</span>
                      </div>
                    </div>
                    
                    <div className="p-6 bg-slate-50/50">
                      <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                        <div>
                          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                            <CalendarDays className="w-3 h-3" /> Date
                          </p>
                          <p className="font-bold text-slate-800">{format(new Date(booking.trip.departureTime), "MMM do, yyyy")}</p>
                          <p className="text-sm text-slate-500">{format(new Date(booking.trip.departureTime), "h:mm a")}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> Seat
                          </p>
                          <p className="font-bold text-2xl text-orange-500 leading-none">{booking.seatNumber}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Passenger</p>
                          <p className="font-bold text-slate-800 truncate">{session.user.name}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                            <BusFront className="w-3 h-3" /> Bus Plate
                          </p>
                          <p className="font-bold text-slate-800">{booking.trip.bus.plateNumber}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
