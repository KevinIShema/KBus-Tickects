import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function upsertOperatorMembership({
  operatorId,
  userId,
  role
}: {
  operatorId: string;
  userId: string;
  role: "OPERATOR_ADMIN" | "TRIP_STAFF" | "DRIVER";
}) {
  const existingMembership = await prisma.operatorStaff.findFirst({
    where: {
      operatorId,
      userId
    }
  });

  if (existingMembership) {
    return prisma.operatorStaff.update({
      where: {
        id: existingMembership.id
      },
      data: {
        role,
        isActive: true
      }
    });
  }

  return prisma.operatorStaff.create({
    data: {
      operatorId,
      userId,
      role,
      isActive: true
    }
  });
}

async function main() {
  const defaultPassword = "Password123!";
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  const platformAdmin = await prisma.user.upsert({
    where: {
      email: "admin@example.test"
    },
    update: {
      fullName: "Platform Admin",
      phoneNumber: "0788000000",
      role: "PLATFORM_ADMIN",
      passwordHash,
      isActive: true,
      mustChangePassword: false
    },
    create: {
      fullName: "Platform Admin",
      phoneNumber: "0788000000",
      email: "admin@example.test",
      role: "PLATFORM_ADMIN",
      passwordHash,
      isActive: true,
      mustChangePassword: false
    }
  });

  const operator = await prisma.operator.upsert({
    where: {
      tin: "100000001"
    },
    update: {
      legalName: "K-BUS Demo Transport Ltd",
      tradingName: "K-BUS Demo",
      ruraLicenseNo: "RURA-DEMO-001",
      phoneNumber: "0788111001",
      email: "operator1001@example.test",
      status: "APPROVED",
      commissionRate: 10
    },
    create: {
      legalName: "K-BUS Demo Transport Ltd",
      tradingName: "K-BUS Demo",
      tin: "100000001",
      ruraLicenseNo: "RURA-DEMO-001",
      phoneNumber: "0788111001",
      email: "operator1001@example.test",
      status: "APPROVED",
      commissionRate: 10
    }
  });

  const operatorAdmin = await prisma.user.upsert({
    where: {
      email: "operator1001@example.test"
    },
    update: {
      fullName: "Kevin Iragena",
      phoneNumber: "0788111001",
      role: "OPERATOR_ADMIN",
      operatorId: operator.id,
      passwordHash,
      isActive: true,
      mustChangePassword: false
    },
    create: {
      fullName: "Kevin Iragena",
      phoneNumber: "0788111001",
      email: "operator1001@example.test",
      role: "OPERATOR_ADMIN",
      operatorId: operator.id,
      passwordHash,
      isActive: true,
      mustChangePassword: false
    }
  });

  await upsertOperatorMembership({
    operatorId: operator.id,
    userId: operatorAdmin.id,
    role: "OPERATOR_ADMIN"
  });

  const tripStaff = await prisma.user.upsert({
    where: {
      email: "tripstaff1001@example.test"
    },
    update: {
      fullName: "Trip Staff Demo",
      phoneNumber: "0788777001",
      role: "TRIP_STAFF",
      operatorId: operator.id,
      passwordHash,
      isActive: true,
      mustChangePassword: false
    },
    create: {
      fullName: "Trip Staff Demo",
      phoneNumber: "0788777001",
      email: "tripstaff1001@example.test",
      role: "TRIP_STAFF",
      operatorId: operator.id,
      passwordHash,
      isActive: true,
      mustChangePassword: false
    }
  });

  await upsertOperatorMembership({
    operatorId: operator.id,
    userId: tripStaff.id,
    role: "TRIP_STAFF"
  });

  console.log("Seed completed successfully.");
  console.log("");
  console.log("Platform Admin:");
  console.log("Email: admin@example.test");
  console.log(`Password: ${defaultPassword}`);
  console.log("");
  console.log("Operator Admin:");
  console.log("Email: operator1001@example.test");
  console.log(`Password: ${defaultPassword}`);
  console.log("");
  console.log("Trip Staff:");
  console.log("Email: tripstaff1001@example.test");
  console.log(`Password: ${defaultPassword}`);
  console.log("");
  console.log("Created/updated records:");
  console.log({
    platformAdminId: platformAdmin.id,
    operatorId: operator.id,
    operatorAdminId: operatorAdmin.id,
    tripStaffId: tripStaff.id
  });
}

main()
  .catch((error) => {
    console.error("Seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });