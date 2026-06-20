import { openDB, DBSchema, IDBPDatabase } from "idb";

export interface OfflineTicket {
  id: string;
  bookingId: string;
  qrCode: string;
  passengerName: string;
  seatNumber: number;
  scanStatus: "UNSCANNED" | "BOARDED";
  scannedAt?: Date;
  needsSync?: boolean; // Flag to indicate it was scanned offline and needs syncing
}

interface MokokaDB extends DBSchema {
  tickets: {
    key: string; // qrCode
    value: OfflineTicket;
    indexes: { "by-booking": string };
  };
}

let dbPromise: Promise<IDBPDatabase<MokokaDB>>;

export function getDB() {
  if (!dbPromise && typeof window !== "undefined") {
    dbPromise = openDB<MokokaDB>("mokoka-driver-db", 1, {
      upgrade(db) {
        const ticketStore = db.createObjectStore("tickets", {
          keyPath: "qrCode",
        });
        ticketStore.createIndex("by-booking", "bookingId");
      },
    });
  }
  return dbPromise;
}

export async function saveManifestOffline(tickets: OfflineTicket[]) {
  const db = await getDB();
  const tx = db.transaction("tickets", "readwrite");
  await Promise.all(tickets.map((ticket) => tx.store.put({ ...ticket, needsSync: false })));
  await tx.done;
}

export async function scanTicketOffline(qrCode: string): Promise<{ success: boolean; message: string; ticket?: OfflineTicket }> {
  const db = await getDB();
  const tx = db.transaction("tickets", "readwrite");
  const ticket = await tx.store.get(qrCode);

  if (!ticket) {
    return { success: false, message: "Ticket not found in offline manifest" };
  }

  if (ticket.scanStatus === "BOARDED") {
    return { success: false, message: "Ticket already scanned!" };
  }

  // Update status locally
  ticket.scanStatus = "BOARDED";
  ticket.scannedAt = new Date();
  ticket.needsSync = true;
  await tx.store.put(ticket);
  await tx.done;

  return { success: true, message: "Ticket verified offline!", ticket };
}

export async function getPendingSyncs(): Promise<OfflineTicket[]> {
  const db = await getDB();
  const allTickets = await db.getAll("tickets");
  return allTickets.filter(t => t.needsSync);
}

export async function markAsSynced(qrCode: string) {
  const db = await getDB();
  const tx = db.transaction("tickets", "readwrite");
  const ticket = await tx.store.get(qrCode);
  if (ticket) {
    ticket.needsSync = false;
    await tx.store.put(ticket);
  }
  await tx.done;
}
