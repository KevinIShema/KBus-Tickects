// import { Router, type Request, type Response } from "express";
// import { PrismaClient } from "@prisma/client";

// const router: Router = Router();
// const prisma = new PrismaClient();

// function normalizeSearch(value: unknown) {
//   if (typeof value !== "string") {
//     return "";
//   }

//   return value.trim().toLowerCase();
// }

// router.get("/search", async (req: Request, res: Response) => {
//   try {
//     const q = normalizeSearch(req.query.q);
//     const limitRaw = Number(req.query.limit || 10);
//     const limit = Number.isFinite(limitRaw)
//       ? Math.min(Math.max(limitRaw, 1), 20)
//       : 10;

//     if (!q) {
//       const popularStops = await prisma.stop.findMany({
//         where: {
//           isActive: true
//         },
//         orderBy: [
//           {
//             popularityScore: "desc"
//           },
//           {
//             displayName: "asc"
//           }
//         ],
//         take: limit,
//         select: {
//           id: true,
//           canonicalName: true,
//           displayName: true,
//           shortCode: true,
//           province: true,
//           district: true,
//           type: true,
//           aliases: true,
//           popularityScore: true
//         }
//       });

//       return res.json({
//         stops: popularStops
//       });
//     }

//     const stops = await prisma.stop.findMany({
//       where: {
//         isActive: true,
//         OR: [
//           {
//             canonicalName: {
//               contains: q,
//               mode: "insensitive"
//             }
//           },
//           {
//             displayName: {
//               contains: q,
//               mode: "insensitive"
//             }
//           },
//           {
//             shortCode: {
//               contains: q,
//               mode: "insensitive"
//             }
//           },
//           {
//             province: {
//               contains: q,
//               mode: "insensitive"
//             }
//           },
//           {
//             district: {
//               contains: q,
//               mode: "insensitive"
//             }
//           },
//           {
//             aliases: {
//               has: q
//             }
//           }
//         ]
//       },
//       orderBy: [
//         {
//           popularityScore: "desc"
//         },
//         {
//           displayName: "asc"
//         }
//       ],
//       take: limit,
//       select: {
//         id: true,
//         canonicalName: true,
//         displayName: true,
//         shortCode: true,
//         province: true,
//         district: true,
//         type: true,
//         aliases: true,
//         popularityScore: true
//       }
//     });

//     return res.json({
//       stops
//     });
//   } catch (error) {
//     console.error("Stop search failed:", error);

//     return res.status(500).json({
//       message: "Could not search stops."
//     });
//   }
// });


// export default router;