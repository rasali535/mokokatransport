"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { createBus } from "@/app/actions/operator";

export function CreateBusForm() {
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const res = await createBus(formData);

    setIsLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Bus added successfully");
      (e.target as HTMLFormElement).reset();
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="plateNumber">Plate Number</Label>
        <Input id="plateNumber" name="plateNumber" placeholder="B 123 ABC" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="capacity">Seat Capacity</Label>
        <Input id="capacity" name="capacity" type="number" min="1" max="100" defaultValue="40" required />
      </div>
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Saving..." : "Add Bus"}
      </Button>
    </form>
  );
}
