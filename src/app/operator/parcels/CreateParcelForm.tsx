"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createParcel } from "@/app/actions/operator";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function CreateParcelForm({ trips }: { trips: any[] }) {
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const res = await createParcel(formData);

    setIsLoading(false);

    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success("Parcel registered successfully!");
      (e.target as HTMLFormElement).reset();
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="tripId">Assign to Trip</Label>
        <Select name="tripId" required>
          <SelectTrigger>
            <SelectValue placeholder="Select a trip" />
          </SelectTrigger>
          <SelectContent>
            {trips.map(trip => (
              <SelectItem key={trip.id} value={trip.id}>
                {trip.route.origin} → {trip.route.destination} ({new Date(trip.departureTime).toLocaleDateString()}) - Bus: {trip.bus.plateNumber}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="senderName">Sender Name</Label>
        <Input id="senderName" name="senderName" required />
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="receiverName">Receiver Name</Label>
        <Input id="receiverName" name="receiverName" required />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="receiverPhone">Receiver Phone</Label>
        <Input id="receiverPhone" name="receiverPhone" required />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Parcel Description</Label>
        <Input id="description" name="description" placeholder="e.g. Document, Electronics" required />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="weight">Weight (kg)</Label>
        <Input id="weight" name="weight" type="number" step="0.1" required />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="price">Price (BWP)</Label>
        <Input id="price" name="price" type="number" step="1" required />
      </div>

      <Button type="submit" disabled={isLoading} className="mt-2 bg-orange-500 hover:bg-orange-600">
        {isLoading ? "Saving..." : "Register Parcel"}
      </Button>
    </form>
  );
}
