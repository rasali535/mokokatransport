"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createBus(data: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user || ((session.user as any).role !== "OPERATOR" && (session.user as any).role !== "ADMIN")) {
    return { error: "Unauthorized" };
  }

  const plateNumber = data.get("plateNumber") as string;
  const capacity = parseInt(data.get("capacity") as string);

  if (!plateNumber || isNaN(capacity)) {
    return { error: "Missing or invalid fields" };
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: session.user.email! } });
    await prisma.bus.create({
      data: {
        plateNumber,
        capacity,
        operatorId: user?.id,
      },
    });

    revalidatePath("/operator/buses");
    return { success: true };
  } catch (err: any) {
    if (err.code === 'P2002') return { error: "Bus plate number already exists" };
    return { error: err.message };
  }
}

export async function createRoute(data: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user || ((session.user as any).role !== "OPERATOR" && (session.user as any).role !== "ADMIN")) {
    return { error: "Unauthorized" };
  }

  const origin = data.get("origin") as string;
  const destination = data.get("destination") as string;
  const intermediateStops = data.get("intermediateStops") as string;
  const distance = parseFloat(data.get("distance") as string);
  const basePrice = parseFloat(data.get("basePrice") as string);

  if (!origin || !destination || isNaN(basePrice)) {
    return { error: "Missing or invalid fields" };
  }

  try {
    await prisma.route.create({
      data: {
        origin,
        destination,
        intermediateStops,
        distance: isNaN(distance) ? null : distance,
        basePrice,
      },
    });

    revalidatePath("/operator/routes");
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function createTrip(data: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user || ((session.user as any).role !== "OPERATOR" && (session.user as any).role !== "ADMIN")) {
    return { error: "Unauthorized" };
  }

  const routeId = data.get("routeId") as string;
  const busId = data.get("busId") as string;
  const departureTimeStr = data.get("departureTime") as string;
  const price = parseFloat(data.get("price") as string);

  if (!routeId || !busId || !departureTimeStr || isNaN(price)) {
    return { error: "Missing or invalid fields" };
  }

  try {
    await prisma.trip.create({
      data: {
        routeId,
        busId,
        departureTime: new Date(departureTimeStr),
        price,
      },
    });

    revalidatePath("/operator/trips");
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function createParcel(data: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user || ((session.user as any).role !== "OPERATOR" && (session.user as any).role !== "ADMIN")) {
    return { error: "Unauthorized" };
  }

  const tripId = data.get("tripId") as string;
  const senderName = data.get("senderName") as string;
  const receiverName = data.get("receiverName") as string;
  const receiverPhone = data.get("receiverPhone") as string;
  const description = data.get("description") as string;
  const weight = parseFloat(data.get("weight") as string);
  const price = parseFloat(data.get("price") as string);

  if (!tripId || !senderName || !receiverName || !receiverPhone || !description || isNaN(weight) || isNaN(price)) {
    return { error: "Missing or invalid fields" };
  }

  // Generate a tracking number
  const trackingNumber = `PKG-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000)}`;

  try {
    await prisma.parcel.create({
      data: {
        trackingNumber,
        senderName,
        receiverName,
        receiverPhone,
        description,
        weight,
        price,
        tripId,
        status: "PENDING",
      },
    });

    revalidatePath("/operator/parcels");
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}
