"use client";

import { useState, useEffect } from "react";
import { OfflineTicket, saveManifestOffline, getPendingSyncs, markAsSynced } from "@/lib/indexeddb";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Download, Upload, Play, Users } from "lucide-react";

export default function DriverManifestPage() {
  const [tickets, setTickets] = useState<OfflineTicket[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const [pendingSyncs, setPendingSyncs] = useState(0);

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Initial sync check
    checkPendingSyncs();

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const checkPendingSyncs = async () => {
    const pending = await getPendingSyncs();
    setPendingSyncs(pending.length);
  };

  const fetchManifest = async () => {
    // In a real app, this would fetch from /api/driver/manifest based on driver's assigned trip
    toast.info("Downloading manifest for today's trip...");
    
    // Mock API response
    const mockTickets: OfflineTicket[] = [
      { id: "1", bookingId: "B1", qrCode: "TKT-XYZ123", passengerName: "Tshepo Mokoka", seatNumber: 1, scanStatus: "UNSCANNED" },
      { id: "2", bookingId: "B2", qrCode: "TKT-ABC987", passengerName: "Kago Modise", seatNumber: 2, scanStatus: "UNSCANNED" }
    ];

    try {
      await saveManifestOffline(mockTickets);
      setTickets(mockTickets);
      toast.success("Manifest downloaded to device!");
    } catch (e) {
      toast.error("Failed to save manifest locally");
    }
  };

  const syncScanLogs = async () => {
    const pending = await getPendingSyncs();
    if (pending.length === 0) {
      toast.info("Everything is up to date!");
      return;
    }

    toast.info(`Syncing ${pending.length} scan(s)...`);
    // Mock sync API call
    for (const t of pending) {
      // await fetch("/api/driver/sync", { method: "POST", body: JSON.stringify(t) })
      await markAsSynced(t.qrCode);
    }
    
    toast.success("Sync complete!");
    checkPendingSyncs();
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trip Manifest</h1>
          <p className="text-muted-foreground">Manage passengers and offline sync</p>
        </div>
        <div className="flex gap-2 items-center">
          <Badge variant={isOffline ? "destructive" : "default"}>
            {isOffline ? "OFFLINE" : "ONLINE"}
          </Badge>
          {pendingSyncs > 0 && (
            <Badge variant="secondary" className="animate-pulse">
              {pendingSyncs} Pending Syncs
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Download Manifest</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button onClick={fetchManifest} className="w-full" disabled={isOffline}>
              Download
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Sync Logs</CardTitle>
            <Upload className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button onClick={syncScanLogs} variant="outline" className="w-full" disabled={isOffline || pendingSyncs === 0}>
              Sync Now
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Start Trip</CardTitle>
            <Play className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button variant="default" className="w-full bg-green-600 hover:bg-green-700">
              Start Trip
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" /> Passenger List
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tickets.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground border-2 border-dashed rounded-xl">
              No manifest downloaded. Connect to internet and click Download.
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map(t => (
                <div key={t.id} className="flex items-center justify-between p-4 border rounded-lg bg-card">
                  <div>
                    <p className="font-semibold">{t.passengerName}</p>
                    <p className="text-sm text-muted-foreground">Seat {t.seatNumber} | {t.qrCode}</p>
                  </div>
                  <Badge variant={t.scanStatus === "BOARDED" ? "default" : "secondary"}>
                    {t.scanStatus}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
