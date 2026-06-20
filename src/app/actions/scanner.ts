"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function validateTicket(qrCode: string) {
  const session = await getServerSession(authOptions);

  if (!session?.user || (session.user as any).role !== "DRIVER") {
    return { error: "Unauthorized. Drivers only." };
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { qrCode },
      include: {
        ticket: true,
        passenger: {
          select: { name: true, email: true },
        },
        trip: {
          include: { route: true },
        },
      },
    });

    if (!booking) {
      return { error: "Invalid QR Code. No booking found." };
    }

    if (!booking.ticket) {
      return { error: "Ticket not generated for this booking." };
    }

    if (booking.ticket.scanStatus === "BOARDED") {
      return { error: "Ticket has already been scanned/boarded!" };
    }

    // Mark as boarded
    await prisma.ticket.update({
      where: { id: booking.ticket.id },
      data: {
        scanStatus: "BOARDED",
        scannedAt: new Date(),
      },
    });

    return { 
      success: true, 
      ticket: booking 
    };

  } catch (err: any) {
    return { error: err.message };
  }
}
