"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createTrip } from "@/app/actions/operator";
import { toast } from "sonner";

export function CreateTripForm({ routes, buses }: { routes: any[]; buses: any[] }) {
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const res = await createTrip(formData);

    setIsLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Trip scheduled successfully");
      (e.target as HTMLFormElement).reset();
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="routeId">Route</Label>
        <Select name="routeId" required>
          <SelectTrigger>
            <SelectValue placeholder="Select Route" />
          </SelectTrigger>
          <SelectContent>
            {routes.map(r => (
              <SelectItem key={r.id} value={r.id}>{r.origin} to {r.destination}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="busId">Bus</Label>
        <Select name="busId" required>
          <SelectTrigger>
            <SelectValue placeholder="Select Bus" />
          </SelectTrigger>
          <SelectContent>
            {buses.map(b => (
              <SelectItem key={b.id} value={b.id}>{b.plateNumber} ({b.capacity} seats)</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="departureTime">Departure Time</Label>
        <Input id="departureTime" name="departureTime" type="datetime-local" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="price">Price (BWP)</Label>
        <Input id="price" name="price" type="number" required />
      </div>
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Scheduling..." : "Schedule Trip"}
      </Button>
    </form>
  );
}
