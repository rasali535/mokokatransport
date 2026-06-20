// In a real production system, this would use the twilio npm package or Meta Graph API.
export async function sendWhatsAppMessage(to: string, message: string) {
  console.log(`[WhatsApp Outbound to ${to}]: ${message}`);
  // Mock API call
  return { success: true, messageId: `WA-${Math.random().toString(36).substring(2, 10)}` };
}

export async function sendWhatsAppTicket(to: string, ticketCode: string, origin: string, destination: string, departureTime: Date, seatNumber: number) {
  const message = `🚌 *Mokoka Transport Ticket Confirmed!*
  
Route: ${origin} to ${destination}
Date: ${departureTime.toLocaleString()}
Seat: ${seatNumber}
Ticket Code: ${ticketCode}

Please show this code to the driver upon boarding. Safe travels!`;

  return sendWhatsAppMessage(to, message);
}
