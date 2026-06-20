import { prisma } from "@/lib/prisma";

export type PaymentProvider = "ORANGE_MONEY" | "STRIPE" | "CASH";

export async function createPaymentIntent(bookingId: string, amount: number, provider: PaymentProvider) {
  // In a real application, you would make an API call to the provider here.
  // E.g. Orange Money Web Payment API to get a payment URL.
  
  const payment = await prisma.payment.create({
    data: {
      bookingId,
      provider,
      amount,
      status: "PENDING",
      transactionId: `TXN-${Math.random().toString(36).substring(2, 12).toUpperCase()}`,
    }
  });

  // Mock returning a payment URL for redirect
  return {
    paymentId: payment.id,
    transactionId: payment.transactionId,
    paymentUrl: `/payment/checkout?paymentId=${payment.id}`
  };
}

export async function confirmPayment(paymentId: string) {
  // This simulates the webhook or the return URL from the provider.
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { booking: true }
  });

  if (!payment) {
    throw new Error("Payment not found");
  }

  if (payment.status === "COMPLETED") {
    return payment; // already processed
  }

  // Update payment status
  const updatedPayment = await prisma.payment.update({
    where: { id: paymentId },
    data: { status: "COMPLETED" }
  });

  // Upgrade booking to PAID and generate ticket
  await prisma.booking.update({
    where: { id: payment.bookingId },
    data: { status: "PAID", paymentId: updatedPayment.id }
  });

  // Generate the actual ticket
  await prisma.ticket.create({
    data: {
      bookingId: payment.bookingId,
    }
  });

  return updatedPayment;
}
