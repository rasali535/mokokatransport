"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { scanTicketOffline } from "@/lib/indexeddb";
import Link from "next/link";

export default function ScanPage() {
  const [qrCode, setQrCode] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scanning || !qrCode) return;
    setScanning(true);
    setScanResult(null);

    try {
      toast.info(`Checking ticket: ${qrCode}`);
      
      // Attempt offline verification first
      const offlineResult = await scanTicketOffline(qrCode);
      
      if (offlineResult.success) {
        setScanResult({
          success: true,
          message: offlineResult.message,
          ticket: offlineResult.ticket ? {
            id: offlineResult.ticket.id,
            bookingId: offlineResult.ticket.bookingId,
            scanStatus: "BOARDED",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          } : undefined
        });
        toast.success(offlineResult.message);
        setQrCode("");
      } else {
        setScanResult({ success: false, message: offlineResult.message });
        toast.error(offlineResult.message);
      }
    } catch (error: any) {
      setScanResult({ success: false, message: error.message || "Offline verification failed" });
      toast.error("Offline verification failed");
    } finally {
      // Small delay before allowing next scan
      setTimeout(() => setScanning(false), 2000);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-md py-8">
      <Link href="/driver" className="mb-4 inline-block">
        <Button variant="outline">← Back</Button>
      </Link>
      
      <Card>
        <CardHeader>
          <CardTitle>QR Scanner Simulation</CardTitle>
          <CardDescription>
            For MVP testing, paste the Ticket QR Code text below to simulate a camera scan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleScan} className="flex flex-col gap-4">
            <Input 
              placeholder="Paste QR Code (e.g., TKT-12345678)" 
              value={qrCode}
              onChange={(e) => setQrCode(e.target.value)}
              required
            />
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Validating..." : "Validate Ticket"}
            </Button>
          </form>

          {result && (
            <div className={`mt-6 p-4 rounded-lg border ${result.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <h3 className={`font-bold ${result.success ? 'text-green-700' : 'text-red-700'}`}>
                {result.success ? '✅ Valid Ticket' : '❌ Invalid Ticket'}
              </h3>
              {result.success ? (
                <div className="mt-2 text-sm text-green-800 space-y-1">
                  <p><strong>Passenger:</strong> {result.data.booking.passenger.name}</p>
                  <p><strong>Seat:</strong> {result.data.booking.seatNumber}</p>
                  <p><strong>Trip:</strong> {result.data.booking.trip.route.origin} to {result.data.booking.trip.route.destination}</p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-red-800">{result.message}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
