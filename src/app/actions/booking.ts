"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function bookSeat(tripId: string, seatNumber: number) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return { error: "You must be logged in to book a seat" };
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return { error: "User not found" };
  }

  try {
    // Check if seat is already booked (and not expired)
    const existingBooking = await prisma.booking.findFirst({
      where: {
        tripId,
        seatNumber,
        OR: [
          { status: "PAID" },
          { 
            status: "RESERVED",
            expiresAt: { gt: new Date() } // reserved and not yet expired
          }
        ]
      },
    });

    if (existingBooking) {
      return { error: "This seat is already booked or currently reserved by someone else." };
    }

    // Clean up any expired reservations for this seat so we don't clutter the DB
    await prisma.booking.deleteMany({
      where: {
        tripId,
        seatNumber,
        status: "RESERVED",
        expiresAt: { lte: new Date() }
      }
    });

    // Create a new reservation valid for 10 minutes
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    const booking = await prisma.booking.create({
      data: {
        tripId,
        passengerId: user.id,
        seatNumber,
        status: "RESERVED",
        expiresAt,
        qrCode: `TKT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`, // Pre-generate QR code
      },
    });

    // We do NOT create a ticket yet. The ticket is created upon successful payment.
    return { success: true, bookingId: booking.id, qrCode: booking.qrCode, expiresAt: expiresAt.toISOString() };
  } catch (err: any) {
    return { error: err.message };
  }
}
