// import { PrismaClient } from "@prisma/client";
// import { Router, type Request, type Response, type NextFunction } from "express";

// const router: Router = Router();
// const prisma = new PrismaClient();

// type AuthenticatedRequest = Request & {
//   user?: {
//     id?: string;
//     sub?: string;
//     role?: string;
//     operatorId?: string | null;
//   };
// };

// function normalizeText(value: unknown) {
//   if (typeof value !== "string") {
//     return "";
//   }

//   return value.trim();
// }

// function normalizeArray(value: unknown) {
//   if (!Array.isArray(value)) {
//     return [];
//   }

//   return value
//     .filter((item) => typeof item === "string")
//     .map((item) => item.trim().toLowerCase())
//     .filter(Boolean);
// }

// function getUserId(req: AuthenticatedRequest) {
//   return req.user?.id || req.user?.sub || "";
// }

// function requireOperatorUser(
//   req: AuthenticatedRequest,
//   res: Response,
//   next: NextFunction
// ) {
//   const userId = getUserId(req);
//   const role = req.user?.role;
//   const operatorId = req.user?.operatorId;

//   if (!userId || !role) {
//     return res.status(401).json({
//       message: "Login required."
//     });
//   }

//   if (!["OPERATOR_ADMIN", "TRIP_STAFF"].includes(role)) {
//     return res.status(403).json({
//       message: "Only operator users can request stops."
//     });
//   }

//   if (!operatorId) {
//     return res.status(403).json({
//       message: "Your account is not linked to an operator."
//     });
//   }

//   return next();
// }

// router.get(
//   "/",
//   requireOperatorUser,
//   async (req: AuthenticatedRequest, res: Response) => {
//     try {
//       const operatorId = req.user?.operatorId;

//       const requests = await prisma.stopRequest.findMany({
//         where: {
//           operatorId
//         },
//         orderBy: {
//           createdAt: "desc"
//         },
//         take: 100,
//         include: {
//           matchedExistingStop: {
//             select: {
//               id: true,
//               canonicalName: true,
//               displayName: true,
//               shortCode: true,
//               province: true,
//               district: true,
//               type: true
//             }
//           },
//           approvedStop: {
//             select: {
//               id: true,
//               canonicalName: true,
//               displayName: true,
//               shortCode: true,
//               province: true,
//               district: true,
//               type: true
//             }
//           }
//         }
//       });

//       return res.json({
//         requests
//       });
//     } catch (error) {
//       console.error("Could not load operator stop requests:", error);

//       return res.status(500).json({
//         message: "Could not load stop requests."
//       });
//     }
//   }
// );

// router.post(
//   "/",
//   requireOperatorUser,
//   async (req: AuthenticatedRequest, res: Response) => {
//     try {
//       const requestedName = normalizeText(req.body?.requestedName);
//       const requestedProvince = normalizeText(req.body?.requestedProvince);
//       const requestedDistrict = normalizeText(req.body?.requestedDistrict);
//       const requestedNote = normalizeText(req.body?.requestedNote);
//       const requestedAliases = normalizeArray(req.body?.requestedAliases);

//       if (!requestedName || requestedName.length < 2) {
//         return res.status(400).json({
//           message: "Stop name must be at least 2 characters."
//         });
//       }

//       if (requestedName.length > 100) {
//         return res.status(400).json({
//           message: "Stop name is too long."
//         });
//       }

//       const userId = getUserId(req);
//       const operatorId = req.user?.operatorId || null;

//       const requestedNormalized = requestedName.toLowerCase();

//       const possibleExistingStop = await prisma.stop.findFirst({
//         where: {
//           isActive: true,
//           OR: [
//             {
//               canonicalName: {
//                 equals: requestedName,
//                 mode: "insensitive"
//               }
//             },
//             {
//               displayName: {
//                 equals: requestedName,
//                 mode: "insensitive"
//               }
//             },
//             {
//               shortCode: {
//                 equals: requestedName,
//                 mode: "insensitive"
//               }
//             },
//             {
//               aliases: {
//                 has: requestedNormalized
//               }
//             }
//           ]
//         },
//         select: {
//           id: true,
//           canonicalName: true,
//           displayName: true,
//           shortCode: true,
//           province: true,
//           district: true,
//           type: true
//         }
//       });

//       if (possibleExistingStop) {
//         return res.status(409).json({
//           message: "This stop already exists.",
//           existingStop: possibleExistingStop
//         });
//       }

//       const existingPendingRequest = await prisma.stopRequest.findFirst({
//         where: {
//           operatorId,
//           status: "PENDING",
//           requestedNormalized
//         },
//         select: {
//           id: true,
//           requestedName: true,
//           status: true,
//           createdAt: true
//         }
//       });

//       if (existingPendingRequest) {
//         return res.status(409).json({
//           message: "You already have a pending request for this stop.",
//           request: existingPendingRequest
//         });
//       }

//       const aliases = Array.from(
//         new Set(
//           [requestedNormalized, ...requestedAliases]
//             .map((item) => item.trim().toLowerCase())
//             .filter(Boolean)
//         )
//       );

//       const stopRequest = await prisma.stopRequest.create({
//         data: {
//           requestedName,
//           requestedNormalized,
//           requestedProvince: requestedProvince || null,
//           requestedDistrict: requestedDistrict || null,
//           requestedAliases: aliases,
//           requestedNote: requestedNote || null,
//           operatorId,
//           createdByUserId: userId,
//           status: "PENDING"
//         }
//       });

//       return res.status(201).json({
//         message: "Stop request submitted for admin review.",
//         request: stopRequest
//       });
//     } catch (error) {
//       console.error("Could not create stop request:", error);

//       return res.status(500).json({
//         message: "Could not create stop request."
//       });
//     }
//   }
// );

// export default router;









import { PrismaClient } from "@prisma/client";
import { Router, type Request, type Response, type NextFunction } from "express";

const router: Router = Router();
const prisma = new PrismaClient();

type AuthUser = {
  id?: string;
  sub?: string;
  role?: string;
  operatorId?: string | null;
};

type RequestWithUser = Request & {
  user?: AuthUser;
};

function normalizeText(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function normalizeArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function getUserId(req: Request) {
  const user = (req as RequestWithUser).user;
  return user?.id || user?.sub || "";
}

function requireOperatorUser(req: Request, res: Response, next: NextFunction) {
  const user = (req as RequestWithUser).user;
  const userId = user?.id || user?.sub || "";
  const role = user?.role;
  const operatorId = user?.operatorId;

  if (!userId || !role) {
    return res.status(401).json({
      message: "Login required."
    });
  }

  if (!["OPERATOR_ADMIN", "TRIP_STAFF"].includes(role)) {
    return res.status(403).json({
      message: "Only operator users can request stops."
    });
  }

  if (!operatorId) {
    return res.status(403).json({
      message: "Your account is not linked to an operator."
    });
  }

  return next();
}

router.get("/", requireOperatorUser, async (req: Request, res: Response) => {
  try {
    const user = (req as RequestWithUser).user;
    const operatorId = user?.operatorId;

    const requests = await prisma.stopRequest.findMany({
      where: {
        operatorId
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 100,
      include: {
        matchedExistingStop: {
          select: {
            id: true,
            canonicalName: true,
            displayName: true,
            shortCode: true,
            province: true,
            district: true,
            type: true
          }
        },
        approvedStop: {
          select: {
            id: true,
            canonicalName: true,
            displayName: true,
            shortCode: true,
            province: true,
            district: true,
            type: true
          }
        }
      }
    });

    return res.json({
      requests
    });
  } catch (error) {
    console.error("Could not load operator stop requests:", error);

    return res.status(500).json({
      message: "Could not load stop requests."
    });
  }
});

router.post("/", requireOperatorUser, async (req: Request, res: Response) => {
  try {
    const user = (req as RequestWithUser).user;

    const requestedName = normalizeText(req.body?.requestedName);
    const requestedProvince = normalizeText(req.body?.requestedProvince);
    const requestedDistrict = normalizeText(req.body?.requestedDistrict);
    const requestedNote = normalizeText(req.body?.requestedNote);
    const requestedAliases = normalizeArray(req.body?.requestedAliases);

    if (!requestedName || requestedName.length < 2) {
      return res.status(400).json({
        message: "Stop name must be at least 2 characters."
      });
    }

    if (requestedName.length > 100) {
      return res.status(400).json({
        message: "Stop name is too long."
      });
    }

    const userId = getUserId(req);
    const operatorId = user?.operatorId || null;

    const requestedNormalized = requestedName.toLowerCase();

    const possibleExistingStop = await prisma.stop.findFirst({
      where: {
        isActive: true,
        OR: [
          {
            canonicalName: {
              equals: requestedName,
              mode: "insensitive"
            }
          },
          {
            displayName: {
              equals: requestedName,
              mode: "insensitive"
            }
          },
          {
            shortCode: {
              equals: requestedName,
              mode: "insensitive"
            }
          },
          {
            aliases: {
              has: requestedNormalized
            }
          }
        ]
      },
      select: {
        id: true,
        canonicalName: true,
        displayName: true,
        shortCode: true,
        province: true,
        district: true,
        type: true
      }
    });

    if (possibleExistingStop) {
      return res.status(409).json({
        message: "This stop already exists.",
        existingStop: possibleExistingStop
      });
    }

    const existingPendingRequest = await prisma.stopRequest.findFirst({
      where: {
        operatorId,
        status: "PENDING",
        requestedNormalized
      },
      select: {
        id: true,
        requestedName: true,
        status: true,
        createdAt: true
      }
    });

    if (existingPendingRequest) {
      return res.status(409).json({
        message: "You already have a pending request for this stop.",
        request: existingPendingRequest
      });
    }

    const aliases = Array.from(
      new Set(
        [requestedNormalized, ...requestedAliases]
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean)
      )
    );

    const stopRequest = await prisma.stopRequest.create({
      data: {
        requestedName,
        requestedNormalized,
        requestedProvince: requestedProvince || null,
        requestedDistrict: requestedDistrict || null,
        requestedAliases: aliases,
        requestedNote: requestedNote || null,
        operatorId,
        createdByUserId: userId,
        status: "PENDING"
      }
    });

    return res.status(201).json({
      message: "Stop request submitted for admin review.",
      request: stopRequest
    });
  } catch (error) {
    console.error("Could not create stop request:", error);

    return res.status(500).json({
      message: "Could not create stop request."
    });
  }
});

export default router;