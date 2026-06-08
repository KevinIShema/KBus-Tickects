import { Injectable } from "@nestjs/common";
import { PrismaService} from "../modules/prisma/prisma.service";

@Injectable()
export class StopsService {
  constructor(private readonly prisma: PrismaService) {}

  async searchStops(q?: string, limit = 10) {
    const search = (q || "").trim().toLowerCase();

    const safeLimit = Math.min(Math.max(limit, 1), 20);

    if (!search) {
      const popularStops = await this.prisma.stop.findMany({
        where: {
          isActive: true
        },
        orderBy: [
          {
            popularityScore: "desc"
          },
          {
            displayName: "asc"
          }
        ],
        take: safeLimit,
        select: {
          id: true,
          canonicalName: true,
          displayName: true,
          shortCode: true,
          province: true,
          district: true,
          type: true,
          aliases: true,
          popularityScore: true
        }
      });

      return {
        stops: popularStops
      };
    }

    const stops = await this.prisma.stop.findMany({
      where: {
        isActive: true,
        OR: [
          {
            canonicalName: {
              contains: search,
              mode: "insensitive"
            }
          },
          {
            displayName: {
              contains: search,
              mode: "insensitive"
            }
          },
          {
            shortCode: {
              contains: search,
              mode: "insensitive"
            }
          },
          {
            province: {
              contains: search,
              mode: "insensitive"
            }
          },
          {
            district: {
              contains: search,
              mode: "insensitive"
            }
          },
          {
            aliases: {
              has: search
            }
          }
        ]
      },
      orderBy: [
        {
          popularityScore: "desc"
        },
        {
          displayName: "asc"
        }
      ],
      take: safeLimit,
      select: {
        id: true,
        canonicalName: true,
        displayName: true,
        shortCode: true,
        province: true,
        district: true,
        type: true,
        aliases: true,
        popularityScore: true
      }
    });

    return {
      stops
    };
  }
}