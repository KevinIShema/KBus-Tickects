// import { PrismaClient } from "@prisma/client";

// const prisma = new PrismaClient();

// async function main() {
//   const now = new Date();

//   const trips = await prisma.trip.findMany({
//     select: {
//       id: true
//     }
//   });

//   for (const trip of trips) {
//     const confirmedBookings = await prisma.booking.aggregate({
//       where: {
//         tripId: trip.id,
//         status: "CONFIRMED"
//       },
//       _sum: {
//         passengerCount: true
//       }
//     });

//     const activeReservations = await prisma.reservation.aggregate({
//       where: {
//         tripId: trip.id,
//         isConfirmed: false,
//         releasedAt: null,
//         expiresAt: {
//           gt: now
//         }
//       },
//       _sum: {
//         passengerCount: true
//       }
//     });

//     const confirmedCount = confirmedBookings._sum.passengerCount || 0;
//     const reservedCount = activeReservations._sum.passengerCount || 0;

//     await prisma.trip.update({
//       where: {
//         id: trip.id
//       },
//       data: {
//         confirmedCount,
//         reservedCount
//       }
//     });

//     console.log(
//       `Trip ${trip.id}: confirmed=${confirmedCount}, held=${reservedCount}`
//     );
//   }
// }

// main()
//   .catch((error) => {
//     console.error(error);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });