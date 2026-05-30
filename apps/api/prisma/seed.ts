import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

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

  const existingMembership = await prisma.operatorStaff.findFirst({
    where: {
      operatorId: operator.id,
      userId: operatorAdmin.id
    }
  });

  if (existingMembership) {
    await prisma.operatorStaff.update({
      where: {
        id: existingMembership.id
      },
      data: {
        role: "OPERATOR_ADMIN",
        isActive: true
      }
    });
  } else {
    await prisma.operatorStaff.create({
      data: {
        operatorId: operator.id,
        userId: operatorAdmin.id,
        role: "OPERATOR_ADMIN",
        isActive: true
      }
    });
  }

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
  console.log("Created/updated records:");
  console.log({
    platformAdminId: platformAdmin.id,
    operatorId: operator.id,
    operatorAdminId: operatorAdmin.id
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