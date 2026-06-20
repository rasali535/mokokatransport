import { NextResponse } from "next/server";
import { confirmPayment } from "@/lib/payments";
import { sendWhatsAppTicket } from "@/lib/whatsapp";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // In a real application, you would verify the signature of the webhook payload
    // to ensure it genuinely came from Orange Money / Stripe.
    
    const { paymentId, status } = body;

    if (!paymentId || !status) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    if (status === "SUCCESS") {
      const payment = await confirmPayment(paymentId);
      
      // Fetch the booking to get passenger details
      const booking = await prisma.booking.findUnique({
        where: { id: payment.bookingId },
        include: { passenger: true, trip: { include: { route: true } } }
      });

      if (booking && booking.qrCode) {
        // Find if this user booked via WhatsApp (email ends with @whatsapp.local)
        if (booking.passenger.email.endsWith("@whatsapp.local")) {
          const phoneNumber = "+" + booking.passenger.email.split("@")[0];
          await sendWhatsAppTicket(
            phoneNumber, 
            booking.qrCode, 
            booking.trip.route.origin, 
            booking.trip.route.destination, 
            booking.trip.departureTime, 
            booking.seatNumber
          );
        }
      }
      
      console.log(`Payment confirmed for booking ${payment.bookingId}`);
      
      return NextResponse.json({ success: true, message: "Payment processed" });
    } else {
      return NextResponse.json({ success: false, message: "Payment not successful" }, { status: 400 });
    }
    
  } catch (err: any) {
    console.error("Payment Webhook Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
