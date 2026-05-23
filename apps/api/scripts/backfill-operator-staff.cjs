const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    where: {
      operatorId: {
        not: null
      },
      role: {
        in: ["OPERATOR_ADMIN", "DRIVER"]
      }
    }
  });

  console.log(`Found ${users.length} operator-linked users to backfill.`);

  for (const user of users) {
    if (!user.operatorId) {
      continue;
    }

    const membership = await prisma.operatorStaff.upsert({
      where: {
        userId_operatorId_role: {
          userId: user.id,
          operatorId: user.operatorId,
          role: user.role
        }
      },
      update: {
        isActive: user.isActive
      },
      create: {
        userId: user.id,
        operatorId: user.operatorId,
        role: user.role,
        isActive: user.isActive
      }
    });

    console.log(
      `Backfilled ${user.email || user.phoneNumber} -> ${membership.operatorId} as ${membership.role}`
    );
  }

  console.log("OperatorStaff backfill complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
