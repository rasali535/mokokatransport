"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createRoute } from "@/app/actions/operator";
import { toast } from "sonner";

export function CreateRouteForm() {
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const res = await createRoute(formData);

    setIsLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Route created successfully");
      (e.target as HTMLFormElement).reset();
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="origin">Origin</Label>
        <Input id="origin" name="origin" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="destination">Destination</Label>
        <Input id="destination" name="destination" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="intermediateStops">Intermediate Stops (Comma separated)</Label>
        <Input id="intermediateStops" name="intermediateStops" placeholder="e.g. Palapye, Mahalapye" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="distance">Distance (km)</Label>
        <Input id="distance" name="distance" type="number" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="basePrice">Base Price (BWP)</Label>
        <Input id="basePrice" name="basePrice" type="number" required />
      </div>
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Saving..." : "Create Route"}
      </Button>
    </form>
  );
}
