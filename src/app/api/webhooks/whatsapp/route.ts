import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { createPaymentIntent } from "@/lib/payments";

export async function POST(request: Request) {
  try {
    // Expected Twilio-like payload
    const body = await request.formData();
    const from = body.get("From") as string;
    const incomingMsg = (body.get("Body") as string || "").trim().toLowerCase();

    if (!from) return NextResponse.json({ error: "Missing From number" }, { status: 400 });

    // Find or create session
    let session = await prisma.whatsAppSession.findUnique({ where: { phoneNumber: from } });
    
    if (!session) {
      session = await prisma.whatsAppSession.create({
        data: { phoneNumber: from, state: "INIT" }
      });
    }

    let reply = "";

    // Reset command
    if (incomingMsg === "reset" || incomingMsg === "cancel") {
      await prisma.whatsAppSession.update({ where: { id: session.id }, data: { state: "INIT", contextData: null } });
      reply = "Session reset. Type 'Hi' to start a new booking.";
      await sendWhatsAppMessage(from, reply);
      return NextResponse.json({ success: true });
    }

    // STATE MACHINE
    if (session.state === "INIT") {
      reply = "Welcome to Mokoka Transport! 🚌\nReply with your journey, for example: 'Gaborone to Maun'";
      await prisma.whatsAppSession.update({ where: { id: session.id }, data: { state: "SEARCHING" } });
    
    } else if (session.state === "SEARCHING") {
      // Very basic intent parsing: "origin to destination"
      const parts = incomingMsg.split(" to ");
      if (parts.length !== 2) {
        reply = "Please use the format: 'Origin to Destination' (e.g. Gaborone to Maun)";
      } else {
        const origin = parts[0].trim();
        const destination = parts[1].trim();
        
        // Find trips tomorrow or later for simplicity in pilot
        const trips = await prisma.trip.findMany({
          where: {
            route: {
              origin: { contains: origin },
              destination: { contains: destination }
            },
            departureTime: { gte: new Date() }
          },
          include: { route: true },
          take: 3,
          orderBy: { departureTime: "asc" }
        });

        if (trips.length === 0) {
          reply = `Sorry, we couldn't find any upcoming trips from ${origin} to ${destination}. Try another route.`;
        } else {
          reply = `Found ${trips.length} trip(s):\n`;
          const tripOptions = trips.map((t, idx) => {
            return `${idx + 1}. ${new Date(t.departureTime).toLocaleString()} - ${t.price} BWP`;
          });
          reply += tripOptions.join("\n");
          reply += "\n\nReply with the number of the trip you want to book.";
          
          await prisma.whatsAppSession.update({
            where: { id: session.id },
            data: { 
              state: "SELECTING_TRIP",
              contextData: JSON.stringify(trips.map(t => t.id))
            }
          });
        }
      }

    } else if (session.state === "SELECTING_TRIP") {
      const tripIds = JSON.parse(session.contextData || "[]");
      const selection = parseInt(incomingMsg) - 1;

      if (isNaN(selection) || selection < 0 || selection >= tripIds.length) {
        reply = "Invalid selection. Please reply with the number of the trip.";
      } else {
        const selectedTripId = tripIds[selection];
        const trip = await prisma.trip.findUnique({ where: { id: selectedTripId }, include: { route: true }});

        if (!trip) {
          reply = "Trip not found. Please type 'reset' and try again.";
        } else {
          // Reserve a dummy passenger and seat for the WhatsApp flow pilot
          // In a full system, we would ask for Passenger Name next.
          
          // Let's find or create a dummy user based on phone number
          let passenger = await prisma.user.findFirst({ where: { email: `${from.replace("+", "")}@whatsapp.local` } });
          if (!passenger) {
            passenger = await prisma.user.create({
              data: {
                email: `${from.replace("+", "")}@whatsapp.local`,
                name: "WhatsApp User",
                password: "wa-auth-dummy",
                role: "PASSENGER"
              }
            });
          }

          // Lock seat (we assign seat 1 arbitrarily for the WhatsApp pilot, real system would find available)
          const booking = await prisma.booking.create({
            data: {
              tripId: trip.id,
              passengerId: passenger.id,
              seatNumber: Math.floor(Math.random() * 40) + 1, // Random seat assignment
              status: "RESERVED",
              expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minute hold
              qrCode: `TKT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
            }
          });

          const paymentIntent = await createPaymentIntent(booking.id, trip.price, "ORANGE_MONEY");

          reply = `Seat reserved for 10 minutes!\n\nPlease complete your payment of ${trip.price} BWP via Orange Money here:\nhttp://localhost:3000${paymentIntent.paymentUrl}\n\nOnce paid, you will receive your ticket here.`;
          
          await prisma.whatsAppSession.update({
            where: { id: session.id },
            data: { state: "AWAITING_PAYMENT", contextData: null }
          });
        }
      }

    } else if (session.state === "AWAITING_PAYMENT") {
      reply = "We are still waiting for your payment to confirm the booking. Please use the payment link provided previously, or type 'cancel' to release the seat.";
    }

    await sendWhatsAppMessage(from, reply);
    return NextResponse.json({ success: true });

  } catch (err: any) {
    console.error("WhatsApp Webhook Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
