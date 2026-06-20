import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  // Create Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@mokoka.com" },
    update: {},
    create: {
      email: "admin@mokoka.com",
      name: "System Admin",
      role: "ADMIN",
      password,
    },
  });

  // Create Operator
  const operator = await prisma.user.upsert({
    where: { email: "operator@mokoka.com" },
    update: {},
    create: {
      email: "operator@mokoka.com",
      name: "Fleet Operator",
      role: "OPERATOR",
      password,
    },
  });

  // Create Driver
  const driver = await prisma.user.upsert({
    where: { email: "driver@mokoka.com" },
    update: {},
    create: {
      email: "driver@mokoka.com",
      name: "Bus Driver 1",
      role: "DRIVER",
      password,
    },
  });

  // Create Passenger
  const passenger = await prisma.user.upsert({
    where: { email: "passenger@mokoka.com" },
    update: {},
    create: {
      email: "passenger@mokoka.com",
      name: "John Passenger",
      role: "PASSENGER",
      password,
    },
  });

  // Create a default route
  const route1 = await prisma.route.create({
    data: {
      origin: "Gaborone",
      destination: "Maun",
      intermediateStops: "Palapye,Francistown",
      distance: 850,
      duration: 600, // 10 hours
      basePrice: 250, // 250 Pula
    },
  });

  // Create a default bus
  const bus1 = await prisma.bus.create({
    data: {
      plateNumber: "B 123 ABC",
      capacity: 40,
      operatorId: operator.id,
    },
  });

  // Create a trip for today
  const tripDate = new Date();
  tripDate.setHours(tripDate.getHours() + 24);

  const trip1 = await prisma.trip.create({
    data: {
      routeId: route1.id,
      busId: bus1.id,
      departureTime: tripDate,
      price: 250,
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
