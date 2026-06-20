"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { bookSeat } from "@/app/actions/booking";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

export function SeatSelector({
  tripId,
  capacity,
  bookedSeats,
  price,
}: {
  tripId: string;
  capacity: number;
  bookedSeats: number[];
  price: number;
}) {
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  const handleSeatClick = (seat: number) => {
    if (bookedSeats.includes(seat)) return;
    setSelectedSeat(seat);
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    if (!selectedSeat) return;
    setIsBooking(true);

    const res = await bookSeat(tripId, selectedSeat);

    setIsBooking(false);
    setShowConfirm(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Seat booked successfully!");
      router.push(`/tickets`);
    }
  };

  const rows = Math.ceil(capacity / 4);

  return (
    <div className="flex flex-col items-center">
      {/* Front of Vehicle Indicator */}
      <div className="w-full max-w-sm mb-8 relative">
        <div className="h-16 border-4 border-b-0 border-slate-300 rounded-t-[3rem] bg-slate-50 relative flex items-center justify-center">
          <div className="absolute top-4 w-12 h-2 bg-slate-200 rounded-full"></div>
          <span className="text-sm font-semibold text-slate-400 mt-4 uppercase tracking-widest">Front</span>
        </div>
      </div>

      <div className="bg-slate-100 p-6 sm:p-8 rounded-[2rem] border-4 border-slate-300 w-full max-w-sm mx-auto shadow-inner">
        <div className="flex flex-col gap-4">
          {Array.from({ length: rows }).map((_, rowIndex) => {
            const rowNumber = rowIndex + 1;
            // Seats in this row: 1 to 4
            const rowSeats = [
              rowIndex * 4 + 1,
              rowIndex * 4 + 2,
              rowIndex * 4 + 3,
              rowIndex * 4 + 4,
            ];

            return (
              <div key={rowNumber} className="flex justify-between items-center relative">
                {/* Left side (Window, Aisle) */}
                <div className="flex gap-2">
                  {rowSeats.slice(0, 2).map((seat) => {
                    if (seat > capacity) return <div key={seat} className="w-12 h-14" />; // empty placeholder
                    
                    const isBooked = bookedSeats.includes(seat);
                    const isSelected = selectedSeat === seat;
                    return (
                      <Button
                        key={seat}
                        variant={isBooked ? "secondary" : isSelected ? "default" : "outline"}
                        className={`w-12 h-14 p-0 relative transition-all duration-300 rounded-t-xl rounded-b-md ${
                          isBooked 
                            ? "opacity-50 cursor-not-allowed bg-slate-200 border-slate-300" 
                            : isSelected
                              ? "bg-orange-500 hover:bg-orange-600 border-orange-600 scale-110 shadow-lg text-white z-10"
                              : "bg-white hover:border-orange-500 hover:text-orange-600 hover:shadow-md"
                        }`}
                        onClick={() => handleSeatClick(seat)}
                        disabled={isBooked}
                        aria-label={`Seat ${seat}`}
                      >
                        <span className="text-sm font-bold">{seat}</span>
                        {/* Armrest visual */}
                        <div className="absolute inset-x-1 bottom-1 h-1.5 bg-black/10 rounded-full"></div>
                      </Button>
                    );
                  })}
                </div>

                {/* Aisle Numbering */}
                <div className="w-8 flex items-center justify-center text-xs font-bold text-slate-400">
                  {rowNumber}
                </div>

                {/* Right side (Aisle, Window) */}
                <div className="flex gap-2">
                  {rowSeats.slice(2, 4).map((seat) => {
                    if (seat > capacity) return <div key={seat} className="w-12 h-14" />; // empty placeholder
                    
                    const isBooked = bookedSeats.includes(seat);
                    const isSelected = selectedSeat === seat;
                    return (
                      <Button
                        key={seat}
                        variant={isBooked ? "secondary" : isSelected ? "default" : "outline"}
                        className={`w-12 h-14 p-0 relative transition-all duration-300 rounded-t-xl rounded-b-md ${
                          isBooked 
                            ? "opacity-50 cursor-not-allowed bg-slate-200 border-slate-300" 
                            : isSelected
                              ? "bg-orange-500 hover:bg-orange-600 border-orange-600 scale-110 shadow-lg text-white z-10"
                              : "bg-white hover:border-orange-500 hover:text-orange-600 hover:shadow-md"
                        }`}
                        onClick={() => handleSeatClick(seat)}
                        disabled={isBooked}
                        aria-label={`Seat ${seat}`}
                      >
                        <span className="text-sm font-bold">{seat}</span>
                        {/* Armrest visual */}
                        <div className="absolute inset-x-1 bottom-1 h-1.5 bg-black/10 rounded-full"></div>
                      </Button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-6 text-sm font-medium text-slate-600 mt-8 justify-center bg-slate-50 p-4 rounded-2xl border border-slate-200 w-full max-w-sm">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-slate-300 rounded-md bg-white"></div> 
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-orange-500 rounded-md shadow-sm"></div> 
          <span className="text-orange-700">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-slate-200 rounded-md opacity-60"></div> 
          <span className="text-slate-400">Booked</span>
        </div>
      </div>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-slate-800">Confirm Seat {selectedSeat}</DialogTitle>
            <DialogDescription className="text-base text-slate-500">
              You are about to book seat <span className="font-bold text-orange-500">{selectedSeat}</span>. The total cost will be <span className="font-bold text-slate-800">{price} BWP</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 my-2">
            <p className="text-sm text-orange-800">
              <strong>MVP Note:</strong> Payment will be simulated and marked as PAID automatically upon confirmation.
            </p>
          </div>
          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowConfirm(false)} disabled={isBooking} className="rounded-full">
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={isBooking} className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-8 shadow-md">
              {isBooking ? "Processing..." : "Confirm & Pay"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
