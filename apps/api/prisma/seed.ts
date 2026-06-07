// import { PrismaClient } from "@prisma/client";
// import * as bcrypt from "bcryptjs";

// const prisma = new PrismaClient();

// async function upsertOperatorMembership({
//   operatorId,
//   userId,
//   role
// }: {
//   operatorId: string;
//   userId: string;
//   role: "OPERATOR_ADMIN" | "TRIP_STAFF" | "DRIVER";
// }) {
//   const existingMembership = await prisma.operatorStaff.findFirst({
//     where: {
//       operatorId,
//       userId
//     }
//   });

//   if (existingMembership) {
//     return prisma.operatorStaff.update({
//       where: {
//         id: existingMembership.id
//       },
//       data: {
//         role,
//         isActive: true
//       }
//     });
//   }

//   return prisma.operatorStaff.create({
//     data: {
//       operatorId,
//       userId,
//       role,
//       isActive: true
//     }
//   });
// }

// async function main() {
//   const defaultPassword = "Password123!";
//   const passwordHash = await bcrypt.hash(defaultPassword, 10);

//   const platformAdmin = await prisma.user.upsert({
//     where: {
//       email: "admin@example.test"
//     },
//     update: {
//       fullName: "Platform Admin",
//       phoneNumber: "0788000000",
//       role: "PLATFORM_ADMIN",
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     },
//     create: {
//       fullName: "Platform Admin",
//       phoneNumber: "0788000000",
//       email: "admin@example.test",
//       role: "PLATFORM_ADMIN",
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     }
//   });

//   const operator = await prisma.operator.upsert({
//     where: {
//       tin: "100000001"
//     },
//     update: {
//       legalName: "K-BUS Demo Transport Ltd",
//       tradingName: "K-BUS Demo",
//       ruraLicenseNo: "RURA-DEMO-001",
//       phoneNumber: "0788111001",
//       email: "operator1001@example.test",
//       status: "APPROVED",
//       commissionRate: 10
//     },
//     create: {
//       legalName: "K-BUS Demo Transport Ltd",
//       tradingName: "K-BUS Demo",
//       tin: "100000001",
//       ruraLicenseNo: "RURA-DEMO-001",
//       phoneNumber: "0788111001",
//       email: "operator1001@example.test",
//       status: "APPROVED",
//       commissionRate: 10
//     }
//   });

//   const operatorAdmin = await prisma.user.upsert({
//     where: {
//       email: "operator1001@example.test"
//     },
//     update: {
//       fullName: "Kevin Iragena",
//       phoneNumber: "0788111001",
//       role: "OPERATOR_ADMIN",
//       operatorId: operator.id,
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     },
//     create: {
//       fullName: "Kevin Iragena",
//       phoneNumber: "0788111001",
//       email: "operator1001@example.test",
//       role: "OPERATOR_ADMIN",
//       operatorId: operator.id,
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     }
//   });

//   await upsertOperatorMembership({
//     operatorId: operator.id,
//     userId: operatorAdmin.id,
//     role: "OPERATOR_ADMIN"
//   });

//   const tripStaff = await prisma.user.upsert({
//     where: {
//       email: "tripstaff1001@example.test"
//     },
//     update: {
//       fullName: "Trip Staff Demo",
//       phoneNumber: "0788777001",
//       role: "TRIP_STAFF",
//       operatorId: operator.id,
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     },
//     create: {
//       fullName: "Trip Staff Demo",
//       phoneNumber: "0788777001",
//       email: "tripstaff1001@example.test",
//       role: "TRIP_STAFF",
//       operatorId: operator.id,
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     }
//   });

//   await upsertOperatorMembership({
//     operatorId: operator.id,
//     userId: tripStaff.id,
//     role: "TRIP_STAFF"
//   });

//   console.log("Seed completed successfully.");
//   console.log("");
//   console.log("Platform Admin:");
//   console.log("Email: admin@example.test");
//   console.log(`Password: ${defaultPassword}`);
//   console.log("");
//   console.log("Operator Admin:");
//   console.log("Email: operator1001@example.test");
//   console.log(`Password: ${defaultPassword}`);
//   console.log("");
//   console.log("Trip Staff:");
//   console.log("Email: tripstaff1001@example.test");
//   console.log(`Password: ${defaultPassword}`);
//   console.log("");
//   console.log("Created/updated records:");
//   console.log({
//     platformAdminId: platformAdmin.id,
//     operatorId: operator.id,
//     operatorAdminId: operatorAdmin.id,
//     tripStaffId: tripStaff.id
//   });
// }

// main()
//   .catch((error) => {
//     console.error("Seed failed:");
//     console.error(error);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });






  


  



// import { PrismaClient } from "@prisma/client";
// import * as bcrypt from "bcryptjs";

// const prisma = new PrismaClient();

// async function upsertOperatorMembership({
//   operatorId,
//   userId,
//   role
// }: {
//   operatorId: string;
//   userId: string;
//   role: "OPERATOR_ADMIN" | "TRIP_STAFF" | "DRIVER";
// }) {
//   const existingMembership = await prisma.operatorStaff.findFirst({
//     where: {
//       operatorId,
//       userId
//     }
//   });

//   if (existingMembership) {
//     return prisma.operatorStaff.update({
//       where: {
//         id: existingMembership.id
//       },
//       data: {
//         role,
//         isActive: true
//       }
//     });
//   }

//   return prisma.operatorStaff.create({
//     data: {
//       operatorId,
//       userId,
//       role,
//       isActive: true
//     }
//   });
// }

// async function main() {
//   const defaultPassword = "Password123!";
//   const passwordHash = await bcrypt.hash(defaultPassword, 10);

//   const platformAdmin = await prisma.user.upsert({
//     where: {
//       email: "admin@example.test"
//     },
//     update: {
//       fullName: "Platform Admin",
//       phoneNumber: "0788000000",
//       role: "PLATFORM_ADMIN",
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     },
//     create: {
//       fullName: "Platform Admin",
//       phoneNumber: "0788000000",
//       email: "admin@example.test",
//       role: "PLATFORM_ADMIN",
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     }
//   });

//   const operator = await prisma.operator.upsert({
//     where: {
//       tin: "100000001"
//     },
//     update: {
//       legalName: "K-BUS Demo Transport Ltd",
//       tradingName: "K-BUS Demo",
//       ruraLicenseNo: "RURA-DEMO-001",
//       phoneNumber: "0788111001",
//       email: "operator1001@example.test",
//       status: "APPROVED",
//       commissionRate: 10
//     },
//     create: {
//       legalName: "K-BUS Demo Transport Ltd",
//       tradingName: "K-BUS Demo",
//       tin: "100000001",
//       ruraLicenseNo: "RURA-DEMO-001",
//       phoneNumber: "0788111001",
//       email: "operator1001@example.test",
//       status: "APPROVED",
//       commissionRate: 10
//     }
//   });

//   const operatorAdmin = await prisma.user.upsert({
//     where: {
//       email: "operator1001@example.test"
//     },
//     update: {
//       fullName: "Kevin Iragena",
//       phoneNumber: "0788111001",
//       role: "OPERATOR_ADMIN",
//       operatorId: operator.id,
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     },
//     create: {
//       fullName: "Kevin Iragena",
//       phoneNumber: "0788111001",
//       email: "operator1001@example.test",
//       role: "OPERATOR_ADMIN",
//       operatorId: operator.id,
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     }
//   });

//   await upsertOperatorMembership({
//     operatorId: operator.id,
//     userId: operatorAdmin.id,
//     role: "OPERATOR_ADMIN"
//   });

//   const tripStaff = await prisma.user.upsert({
//     where: {
//       email: "tripstaff1001@example.test"
//     },
//     update: {
//       fullName: "Trip Staff Demo",
//       phoneNumber: "0788777001",
//       role: "TRIP_STAFF",
//       operatorId: operator.id,
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     },
//     create: {
//       fullName: "Trip Staff Demo",
//       phoneNumber: "0788777001",
//       email: "tripstaff1001@example.test",
//       role: "TRIP_STAFF",
//       operatorId: operator.id,
//       passwordHash,
//       isActive: true,
//       mustChangePassword: false
//     }
//   });

//   await upsertOperatorMembership({
//     operatorId: operator.id,
//     userId: tripStaff.id,
//     role: "TRIP_STAFF"
//   });

//   console.log("Seed completed successfully.");
//   console.log("");
//   console.log("Platform Admin:");
//   console.log("Email: admin@example.test");
//   console.log(`Password: ${defaultPassword}`);
//   console.log("");
//   console.log("Operator Admin:");
//   console.log("Email: operator1001@example.test");
//   console.log(`Password: ${defaultPassword}`);
//   console.log("");
//   console.log("Trip Staff:");
//   console.log("Email: tripstaff1001@example.test");
//   console.log(`Password: ${defaultPassword}`);
//   console.log("");
//   console.log("Created/updated records:");
//   console.log({
//     platformAdminId: platformAdmin.id,
//     operatorId: operator.id,
//     operatorAdminId: operatorAdmin.id,
//     tripStaffId: tripStaff.id
//   });
// }

// main()
//   .catch((error) => {
//     console.error("Seed failed:");
//     console.error(error);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });






import { PrismaClient, StopType } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type StopSeed = {
  canonicalName: string;
  displayName: string;
  shortCode: string;
  province: string;
  district?: string | null;
  type: StopType;
  aliases: string[];
  popularityScore?: number;
};

const RWANDA_STOPS: StopSeed[] = [
  // ---------------------------------------------------------------------------
  // KIGALI / MAIN TERMINALS
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Kigali",
    displayName: "Kigali",
    shortCode: "KGL",
    province: "Kigali City",
    district: null,
    type: StopType.CITY,
    aliases: ["kigali city", "kigali town", "kgl"],
    popularityScore: 100
  },
  {
    canonicalName: "Nyabugogo",
    displayName: "Nyabugogo Bus Station",
    shortCode: "NYB",
    province: "Kigali City",
    district: "Nyarugenge",
    type: StopType.TERMINAL,
    aliases: [
      "nyabugogo",
      "nyabugogo bus station",
      "nyabugogo terminal",
      "kigali nyabugogo",
      "main bus station",
      "kigali bus park"
    ],
    popularityScore: 100
  },
  {
    canonicalName: "Remera",
    displayName: "Remera Bus Station",
    shortCode: "RMR",
    province: "Kigali City",
    district: "Gasabo",
    type: StopType.TERMINAL,
    aliases: ["remera", "remera bus station", "remera terminal", "remera park"],
    popularityScore: 80
  },
  {
    canonicalName: "Kimironko",
    displayName: "Kimironko",
    shortCode: "KMR",
    province: "Kigali City",
    district: "Gasabo",
    type: StopType.SUBURB,
    aliases: ["kimironko", "kimironko market", "kimironko gare"],
    popularityScore: 65
  },
  {
    canonicalName: "Kicukiro",
    displayName: "Kicukiro Centre",
    shortCode: "KCK",
    province: "Kigali City",
    district: "Kicukiro",
    type: StopType.SUBURB,
    aliases: ["kicukiro", "kicukiro centre", "kicukiro center"],
    popularityScore: 60
  },
  {
    canonicalName: "Nyamirambo",
    displayName: "Nyamirambo",
    shortCode: "NYM",
    province: "Kigali City",
    district: "Nyarugenge",
    type: StopType.SUBURB,
    aliases: ["nyamirambo", "nyamirambo centre", "nyamirambo center"],
    popularityScore: 55
  },
  {
    canonicalName: "Kacyiru",
    displayName: "Kacyiru",
    shortCode: "KCY",
    province: "Kigali City",
    district: "Gasabo",
    type: StopType.SUBURB,
    aliases: ["kacyiru"],
    popularityScore: 45
  },
  {
    canonicalName: "Kabeza",
    displayName: "Kabeza",
    shortCode: "KBZ",
    province: "Kigali City",
    district: "Kicukiro",
    type: StopType.SUBURB,
    aliases: ["kabeza"],
    popularityScore: 40
  },
  {
    canonicalName: "Kanombe",
    displayName: "Kanombe",
    shortCode: "KNB",
    province: "Kigali City",
    district: "Kicukiro",
    type: StopType.SUBURB,
    aliases: ["kanombe", "kanombe airport area"],
    popularityScore: 45
  },

  // ---------------------------------------------------------------------------
  // NORTHERN CORRIDOR: NYABUGOGO → GICUMBI / GATUNA / MUSANZE / RUBAVU
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Gicumbi",
    displayName: "Gicumbi",
    shortCode: "GCB",
    province: "Northern Province",
    district: "Gicumbi",
    type: StopType.TOWN,
    aliases: ["gicumbi", "byumba", "byumba town"],
    popularityScore: 75
  },
  {
    canonicalName: "Gatuna",
    displayName: "Gatuna Border",
    shortCode: "GTN",
    province: "Northern Province",
    district: "Gicumbi",
    type: StopType.BORDER,
    aliases: ["gatuna", "gatuna border", "uganda border gatuna"],
    popularityScore: 70
  },
  {
    canonicalName: "Rukomo",
    displayName: "Rukomo",
    shortCode: "RKM",
    province: "Northern Province",
    district: "Gicumbi",
    type: StopType.TOWN,
    aliases: ["rukomo"],
    popularityScore: 40
  },
  {
    canonicalName: "Miyove",
    displayName: "Miyove",
    shortCode: "MYV",
    province: "Northern Province",
    district: "Gicumbi",
    type: StopType.TOWN,
    aliases: ["miyove"],
    popularityScore: 35
  },
  {
    canonicalName: "Rutare",
    displayName: "Rutare",
    shortCode: "RTR",
    province: "Northern Province",
    district: "Gicumbi",
    type: StopType.TOWN,
    aliases: ["rutare"],
    popularityScore: 35
  },
  {
    canonicalName: "Base",
    displayName: "Base",
    shortCode: "BSE",
    province: "Northern Province",
    district: "Rulindo",
    type: StopType.TOWN,
    aliases: ["base"],
    popularityScore: 65
  },
  {
    canonicalName: "Rulindo",
    displayName: "Rulindo",
    shortCode: "RLD",
    province: "Northern Province",
    district: "Rulindo",
    type: StopType.TOWN,
    aliases: ["rulindo"],
    popularityScore: 50
  },
  {
    canonicalName: "Shyorongi",
    displayName: "Shyorongi",
    shortCode: "SHY",
    province: "Northern Province",
    district: "Rulindo",
    type: StopType.TOWN,
    aliases: ["shyorongi", "shyorongi centre", "shyorongi center"],
    popularityScore: 45
  },
  {
    canonicalName: "Ruli",
    displayName: "Ruli",
    shortCode: "RLI",
    province: "Northern Province",
    district: "Gakenke",
    type: StopType.TOWN,
    aliases: ["ruli"],
    popularityScore: 35
  },
  {
    canonicalName: "Gakenke",
    displayName: "Gakenke",
    shortCode: "GKN",
    province: "Northern Province",
    district: "Gakenke",
    type: StopType.TOWN,
    aliases: ["gakenke"],
    popularityScore: 60
  },
  {
    canonicalName: "Janja",
    displayName: "Janja",
    shortCode: "JNJ",
    province: "Northern Province",
    district: "Gakenke",
    type: StopType.TOWN,
    aliases: ["janja"],
    popularityScore: 35
  },
  {
    canonicalName: "Musanze",
    displayName: "Musanze",
    shortCode: "MSZ",
    province: "Northern Province",
    district: "Musanze",
    type: StopType.TOWN,
    aliases: [
      "musanze",
      "ruhengeri",
      "ruhengeri town",
      "musanze town",
      "musanze gare"
    ],
    popularityScore: 95
  },
  {
    canonicalName: "Byangabo",
    displayName: "Byangabo",
    shortCode: "BYG",
    province: "Northern Province",
    district: "Musanze",
    type: StopType.TOWN,
    aliases: ["byangabo"],
    popularityScore: 45
  },
  {
    canonicalName: "Mukamira",
    displayName: "Mukamira",
    shortCode: "MKM",
    province: "Northern Province",
    district: "Nyabihu",
    type: StopType.TOWN,
    aliases: ["mukamira"],
    popularityScore: 50
  },
  {
    canonicalName: "Nyabihu",
    displayName: "Nyabihu",
    shortCode: "NBH",
    province: "Western Province",
    district: "Nyabihu",
    type: StopType.TOWN,
    aliases: ["nyabihu"],
    popularityScore: 45
  },
  {
    canonicalName: "Mahoko",
    displayName: "Mahoko",
    shortCode: "MHK",
    province: "Western Province",
    district: "Rubavu",
    type: StopType.TOWN,
    aliases: ["mahoko"],
    popularityScore: 45
  },
  {
    canonicalName: "Rubavu",
    displayName: "Rubavu",
    shortCode: "RBV",
    province: "Western Province",
    district: "Rubavu",
    type: StopType.TOWN,
    aliases: [
      "rubavu",
      "gisenyi",
      "gisenyi town",
      "rubavu town",
      "rubavu main station"
    ],
    popularityScore: 95
  },
  {
    canonicalName: "Gisenyi",
    displayName: "Gisenyi / Rubavu",
    shortCode: "GSY",
    province: "Western Province",
    district: "Rubavu",
    type: StopType.TOWN,
    aliases: ["gisenyi", "gisenyi gare", "gisenyi bus station"],
    popularityScore: 70
  },
  {
    canonicalName: "Butaro",
    displayName: "Butaro",
    shortCode: "BTR",
    province: "Northern Province",
    district: "Burera",
    type: StopType.TOWN,
    aliases: ["butaro"],
    popularityScore: 45
  },
  {
    canonicalName: "Burera",
    displayName: "Burera",
    shortCode: "BRR",
    province: "Northern Province",
    district: "Burera",
    type: StopType.TOWN,
    aliases: ["burera"],
    popularityScore: 45
  },
  {
    canonicalName: "Kivuye",
    displayName: "Kivuye",
    shortCode: "KVY",
    province: "Northern Province",
    district: "Burera",
    type: StopType.TOWN,
    aliases: ["kivuye"],
    popularityScore: 35
  },

  // ---------------------------------------------------------------------------
  // EASTERN CORRIDOR: NYABUGOGO → RWAMAGANA → KAYONZA → NYAGATARE / KAGITUMBA
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Kabuga",
    displayName: "Kabuga",
    shortCode: "KBG",
    province: "Kigali City",
    district: "Gasabo",
    type: StopType.SUBURB,
    aliases: ["kabuga", "kabuga centre", "kabuga center"],
    popularityScore: 55
  },
  {
    canonicalName: "Rwamagana",
    displayName: "Rwamagana",
    shortCode: "RMG",
    province: "Eastern Province",
    district: "Rwamagana",
    type: StopType.TOWN,
    aliases: ["rwamagana", "rwamagana town"],
    popularityScore: 85
  },
  {
    canonicalName: "Kayonza",
    displayName: "Kayonza",
    shortCode: "KYN",
    province: "Eastern Province",
    district: "Kayonza",
    type: StopType.TOWN,
    aliases: ["kayonza", "kayonza town"],
    popularityScore: 90
  },
  {
    canonicalName: "Rwinkwavu",
    displayName: "Rwinkwavu",
    shortCode: "RWK",
    province: "Eastern Province",
    district: "Kayonza",
    type: StopType.TOWN,
    aliases: ["rwinkwavu"],
    popularityScore: 45
  },
  {
    canonicalName: "Kabarondo",
    displayName: "Kabarondo",
    shortCode: "KBD",
    province: "Eastern Province",
    district: "Kayonza",
    type: StopType.TOWN,
    aliases: ["kabarondo"],
    popularityScore: 45
  },
  {
    canonicalName: "Nyagasambu",
    displayName: "Nyagasambu",
    shortCode: "NGS",
    province: "Eastern Province",
    district: "Rwamagana",
    type: StopType.TOWN,
    aliases: ["nyagasambu"],
    popularityScore: 45
  },
  {
    canonicalName: "Kiramuruzi",
    displayName: "Kiramuruzi",
    shortCode: "KRZ",
    province: "Eastern Province",
    district: "Gatsibo",
    type: StopType.TOWN,
    aliases: ["kiramuruzi"],
    popularityScore: 50
  },
  {
    canonicalName: "Kiziguro",
    displayName: "Kiziguro",
    shortCode: "KZG",
    province: "Eastern Province",
    district: "Gatsibo",
    type: StopType.TOWN,
    aliases: ["kiziguro"],
    popularityScore: 45
  },
  {
    canonicalName: "Gatsibo",
    displayName: "Gatsibo",
    shortCode: "GTS",
    province: "Eastern Province",
    district: "Gatsibo",
    type: StopType.TOWN,
    aliases: ["gatsibo"],
    popularityScore: 45
  },
  {
    canonicalName: "Kabarore",
    displayName: "Kabarore",
    shortCode: "KBR",
    province: "Eastern Province",
    district: "Gatsibo",
    type: StopType.TOWN,
    aliases: ["kabarore"],
    popularityScore: 45
  },
  {
    canonicalName: "Rwagitima",
    displayName: "Rwagitima",
    shortCode: "RWT",
    province: "Eastern Province",
    district: "Gatsibo",
    type: StopType.TOWN,
    aliases: ["rwagitima"],
    popularityScore: 40
  },
  {
    canonicalName: "Gabiro",
    displayName: "Gabiro",
    shortCode: "GBR",
    province: "Eastern Province",
    district: "Gatsibo",
    type: StopType.TOWN,
    aliases: ["gabiro"],
    popularityScore: 40
  },
  {
    canonicalName: "Nyagatare",
    displayName: "Nyagatare",
    shortCode: "NYG",
    province: "Eastern Province",
    district: "Nyagatare",
    type: StopType.TOWN,
    aliases: ["nyagatare", "nyagatare town"],
    popularityScore: 90
  },
  {
    canonicalName: "Ryabega",
    displayName: "Ryabega",
    shortCode: "RYB",
    province: "Eastern Province",
    district: "Nyagatare",
    type: StopType.TOWN,
    aliases: ["ryabega"],
    popularityScore: 40
  },
  {
    canonicalName: "Matimba",
    displayName: "Matimba",
    shortCode: "MTB",
    province: "Eastern Province",
    district: "Nyagatare",
    type: StopType.TOWN,
    aliases: ["matimba"],
    popularityScore: 40
  },
  {
    canonicalName: "Karangazi",
    displayName: "Karangazi",
    shortCode: "KRG",
    province: "Eastern Province",
    district: "Nyagatare",
    type: StopType.TOWN,
    aliases: ["karangazi"],
    popularityScore: 40
  },
  {
    canonicalName: "Kagitumba",
    displayName: "Kagitumba Border",
    shortCode: "KGT",
    province: "Eastern Province",
    district: "Nyagatare",
    type: StopType.BORDER,
    aliases: ["kagitumba", "kagitumba border", "uganda border kagitumba"],
    popularityScore: 70
  },

  // ---------------------------------------------------------------------------
  // EASTERN / SOUTH-EAST CORRIDOR: RWAMAGANA / KIREHE / RUSUMO / MAHAMA
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Ngoma",
    displayName: "Ngoma",
    shortCode: "NGM",
    province: "Eastern Province",
    district: "Ngoma",
    type: StopType.TOWN,
    aliases: ["ngoma", "kibungo", "kibungo town"],
    popularityScore: 75
  },
  {
    canonicalName: "Kibungo",
    displayName: "Kibungo / Ngoma",
    shortCode: "KBN",
    province: "Eastern Province",
    district: "Ngoma",
    type: StopType.TOWN,
    aliases: ["kibungo", "kibungo gare", "kibungo bus station"],
    popularityScore: 60
  },
  {
    canonicalName: "Kirehe",
    displayName: "Kirehe",
    shortCode: "KRH",
    province: "Eastern Province",
    district: "Kirehe",
    type: StopType.TOWN,
    aliases: ["kirehe", "kirehe town"],
    popularityScore: 75
  },
  {
    canonicalName: "Nyakarambi",
    displayName: "Nyakarambi",
    shortCode: "NKB",
    province: "Eastern Province",
    district: "Kirehe",
    type: StopType.TOWN,
    aliases: ["nyakarambi"],
    popularityScore: 55
  },
  {
    canonicalName: "Gatore",
    displayName: "Gatore",
    shortCode: "GTR",
    province: "Eastern Province",
    district: "Kirehe",
    type: StopType.TOWN,
    aliases: ["gatore"],
    popularityScore: 40
  },
  {
    canonicalName: "Rusumo",
    displayName: "Rusumo Border",
    shortCode: "RSM",
    province: "Eastern Province",
    district: "Kirehe",
    type: StopType.BORDER,
    aliases: ["rusumo", "rusumo border", "tanzania border rusumo"],
    popularityScore: 80
  },
  {
    canonicalName: "Mahama",
    displayName: "Mahama",
    shortCode: "MHM",
    province: "Eastern Province",
    district: "Kirehe",
    type: StopType.TOWN,
    aliases: ["mahama", "mahama camp", "mahama refugee camp"],
    popularityScore: 65
  },
  {
    canonicalName: "Rukara",
    displayName: "Rukara",
    shortCode: "RKA",
    province: "Eastern Province",
    district: "Kayonza",
    type: StopType.TOWN,
    aliases: ["rukara"],
    popularityScore: 35
  },
  {
    canonicalName: "Ngarama",
    displayName: "Ngarama",
    shortCode: "NGR",
    province: "Eastern Province",
    district: "Gatsibo",
    type: StopType.TOWN,
    aliases: ["ngarama"],
    popularityScore: 35
  },
  {
    canonicalName: "Muhura",
    displayName: "Muhura",
    shortCode: "MHR",
    province: "Eastern Province",
    district: "Gatsibo",
    type: StopType.TOWN,
    aliases: ["muhura"],
    popularityScore: 35
  },
  {
    canonicalName: "Mimuri",
    displayName: "Mimuri",
    shortCode: "MMR",
    province: "Eastern Province",
    district: "Nyagatare",
    type: StopType.TOWN,
    aliases: ["mimuri"],
    popularityScore: 35
  },

  // ---------------------------------------------------------------------------
  // BUGESERA / SOUTH-EAST KIGALI OUTBOUND
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Bugesera",
    displayName: "Bugesera",
    shortCode: "BGS",
    province: "Eastern Province",
    district: "Bugesera",
    type: StopType.TOWN,
    aliases: ["bugesera"],
    popularityScore: 60
  },
  {
    canonicalName: "Nyamata",
    displayName: "Nyamata",
    shortCode: "NMT",
    province: "Eastern Province",
    district: "Bugesera",
    type: StopType.TOWN,
    aliases: ["nyamata", "nyamata town"],
    popularityScore: 70
  },
  {
    canonicalName: "Ruhuha",
    displayName: "Ruhuha",
    shortCode: "RHH",
    province: "Eastern Province",
    district: "Bugesera",
    type: StopType.TOWN,
    aliases: ["ruhuha"],
    popularityScore: 45
  },
  {
    canonicalName: "Rilima",
    displayName: "Rilima",
    shortCode: "RLM",
    province: "Eastern Province",
    district: "Bugesera",
    type: StopType.TOWN,
    aliases: ["rilima"],
    popularityScore: 40
  },
  {
    canonicalName: "Gashora",
    displayName: "Gashora",
    shortCode: "GSH",
    province: "Eastern Province",
    district: "Bugesera",
    type: StopType.TOWN,
    aliases: ["gashora"],
    popularityScore: 45
  },
  {
    canonicalName: "Ramiro",
    displayName: "Ramiro",
    shortCode: "RAM",
    province: "Eastern Province",
    district: "Bugesera",
    type: StopType.TOWN,
    aliases: ["ramiro"],
    popularityScore: 35
  },
  {
    canonicalName: "Nemba",
    displayName: "Nemba",
    shortCode: "NMB",
    province: "Eastern Province",
    district: "Bugesera",
    type: StopType.TOWN,
    aliases: ["nemba"],
    popularityScore: 40
  },
  {
    canonicalName: "Zaza",
    displayName: "Zaza",
    shortCode: "ZAZ",
    province: "Eastern Province",
    district: "Ngoma",
    type: StopType.TOWN,
    aliases: ["zaza"],
    popularityScore: 40
  },

  // ---------------------------------------------------------------------------
  // SOUTHERN CORRIDOR: NYABUGOGO → MUHANGA → HUYE → AKANYARU / KAMEMBE
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Muhanga",
    displayName: "Muhanga",
    shortCode: "MHG",
    province: "Southern Province",
    district: "Muhanga",
    type: StopType.TOWN,
    aliases: ["muhanga", "gitarama", "gitarama town"],
    popularityScore: 90
  },
  {
    canonicalName: "Gitarama",
    displayName: "Gitarama / Muhanga",
    shortCode: "GTM",
    province: "Southern Province",
    district: "Muhanga",
    type: StopType.TOWN,
    aliases: ["gitarama", "gitarama gare", "gitarama bus station"],
    popularityScore: 65
  },
  {
    canonicalName: "Ruhango",
    displayName: "Ruhango",
    shortCode: "RHG",
    province: "Southern Province",
    district: "Ruhango",
    type: StopType.TOWN,
    aliases: ["ruhango", "ruhango town"],
    popularityScore: 80
  },
  {
    canonicalName: "Kinazi",
    displayName: "Kinazi",
    shortCode: "KNZ",
    province: "Southern Province",
    district: "Ruhango",
    type: StopType.TOWN,
    aliases: ["kinazi"],
    popularityScore: 45
  },
  {
    canonicalName: "Nyanza",
    displayName: "Nyanza",
    shortCode: "NYZ",
    province: "Southern Province",
    district: "Nyanza",
    type: StopType.TOWN,
    aliases: ["nyanza", "nyanza town"],
    popularityScore: 85
  },
  {
    canonicalName: "Huye",
    displayName: "Huye",
    shortCode: "HYE",
    province: "Southern Province",
    district: "Huye",
    type: StopType.TOWN,
    aliases: ["huye", "butare", "butare town", "huye town"],
    popularityScore: 95
  },
  {
    canonicalName: "Butare",
    displayName: "Butare / Huye",
    shortCode: "BTA",
    province: "Southern Province",
    district: "Huye",
    type: StopType.TOWN,
    aliases: ["butare", "butare gare", "butare bus station"],
    popularityScore: 70
  },
  {
    canonicalName: "Save",
    displayName: "Save",
    shortCode: "SAV",
    province: "Southern Province",
    district: "Gisagara",
    type: StopType.TOWN,
    aliases: ["save"],
    popularityScore: 40
  },
  {
    canonicalName: "Gisagara",
    displayName: "Gisagara",
    shortCode: "GSG",
    province: "Southern Province",
    district: "Gisagara",
    type: StopType.TOWN,
    aliases: ["gisagara"],
    popularityScore: 50
  },
  {
    canonicalName: "Akanyaru",
    displayName: "Akanyaru Border",
    shortCode: "AKN",
    province: "Southern Province",
    district: "Gisagara",
    type: StopType.BORDER,
    aliases: ["akanyaru", "akanyaru border", "burundi border akanyaru"],
    popularityScore: 65
  },
  {
    canonicalName: "Nyaruguru",
    displayName: "Nyaruguru",
    shortCode: "NRG",
    province: "Southern Province",
    district: "Nyaruguru",
    type: StopType.TOWN,
    aliases: ["nyaruguru"],
    popularityScore: 50
  },
  {
    canonicalName: "Kibeho",
    displayName: "Kibeho",
    shortCode: "KBH",
    province: "Southern Province",
    district: "Nyaruguru",
    type: StopType.TOWN,
    aliases: ["kibeho"],
    popularityScore: 55
  },
  {
    canonicalName: "Nemba Southern",
    displayName: "Nemba Border",
    shortCode: "NMS",
    province: "Southern Province",
    district: "Bugesera",
    type: StopType.BORDER,
    aliases: ["nemba border", "burundi border nemba"],
    popularityScore: 45
  },

  // ---------------------------------------------------------------------------
  // SOUTH-WEST CORRIDOR: NYAMAGABE / KITABI / MUSHUBI / KAMEMBE
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Nyamagabe",
    displayName: "Nyamagabe",
    shortCode: "NMG",
    province: "Southern Province",
    district: "Nyamagabe",
    type: StopType.TOWN,
    aliases: ["nyamagabe", "gikongoro", "gikongoro town"],
    popularityScore: 75
  },
  {
    canonicalName: "Gikongoro",
    displayName: "Gikongoro / Nyamagabe",
    shortCode: "GKG",
    province: "Southern Province",
    district: "Nyamagabe",
    type: StopType.TOWN,
    aliases: ["gikongoro", "gikongoro gare"],
    popularityScore: 55
  },
  {
    canonicalName: "Kitabi",
    displayName: "Kitabi",
    shortCode: "KTB",
    province: "Southern Province",
    district: "Nyamagabe",
    type: StopType.TOWN,
    aliases: ["kitabi"],
    popularityScore: 60
  },
  {
    canonicalName: "Mushubi",
    displayName: "Mushubi",
    shortCode: "MSB",
    province: "Southern Province",
    district: "Nyamagabe",
    type: StopType.TOWN,
    aliases: ["mushubi"],
    popularityScore: 45
  },
  {
    canonicalName: "Pindura",
    displayName: "Pindura",
    shortCode: "PND",
    province: "Western Province",
    district: "Nyamasheke",
    type: StopType.TOWN,
    aliases: ["pindura"],
    popularityScore: 45
  },
  {
    canonicalName: "Bweyeye",
    displayName: "Bweyeye",
    shortCode: "BWY",
    province: "Western Province",
    district: "Rusizi",
    type: StopType.TOWN,
    aliases: ["bweyeye"],
    popularityScore: 40
  },
  {
    canonicalName: "Kamembe",
    displayName: "Kamembe",
    shortCode: "KMB",
    province: "Western Province",
    district: "Rusizi",
    type: StopType.TOWN,
    aliases: ["kamembe", "cyangugu", "cyangugu town", "kamembe town"],
    popularityScore: 90
  },
  {
    canonicalName: "Rusizi",
    displayName: "Rusizi",
    shortCode: "RSZ",
    province: "Western Province",
    district: "Rusizi",
    type: StopType.TOWN,
    aliases: ["rusizi", "cyangugu", "rusizi town"],
    popularityScore: 85
  },
  {
    canonicalName: "Cyangugu",
    displayName: "Cyangugu / Rusizi",
    shortCode: "CYG",
    province: "Western Province",
    district: "Rusizi",
    type: StopType.TOWN,
    aliases: ["cyangugu", "cyangugu gare", "cyangugu bus station"],
    popularityScore: 65
  },
  {
    canonicalName: "Bugarama",
    displayName: "Bugarama",
    shortCode: "BGM",
    province: "Western Province",
    district: "Rusizi",
    type: StopType.TOWN,
    aliases: ["bugarama"],
    popularityScore: 55
  },
  {
    canonicalName: "Gakoma",
    displayName: "Gakoma",
    shortCode: "GKM",
    province: "Southern Province",
    district: "Gisagara",
    type: StopType.TOWN,
    aliases: ["gakoma"],
    popularityScore: 40
  },

  // ---------------------------------------------------------------------------
  // WESTERN CORRIDOR: MUHANGA → KARONGI → NYAMASHEKE → RUSIZI
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Ngororero",
    displayName: "Ngororero",
    shortCode: "NGO",
    province: "Western Province",
    district: "Ngororero",
    type: StopType.TOWN,
    aliases: ["ngororero"],
    popularityScore: 55
  },
  {
    canonicalName: "Karongi",
    displayName: "Karongi",
    shortCode: "KAR",
    province: "Western Province",
    district: "Karongi",
    type: StopType.TOWN,
    aliases: ["karongi", "kibuye", "kibuye town"],
    popularityScore: 85
  },
  {
    canonicalName: "Kibuye",
    displayName: "Kibuye / Karongi",
    shortCode: "KBY",
    province: "Western Province",
    district: "Karongi",
    type: StopType.TOWN,
    aliases: ["kibuye", "kibuye gare", "kibuye bus station"],
    popularityScore: 65
  },
  {
    canonicalName: "Rubengera",
    displayName: "Rubengera",
    shortCode: "RBG",
    province: "Western Province",
    district: "Karongi",
    type: StopType.TOWN,
    aliases: ["rubengera"],
    popularityScore: 55
  },
  {
    canonicalName: "Gishyita",
    displayName: "Gishyita",
    shortCode: "GST",
    province: "Western Province",
    district: "Karongi",
    type: StopType.TOWN,
    aliases: ["gishyita"],
    popularityScore: 40
  },
  {
    canonicalName: "Mugonero",
    displayName: "Mugonero",
    shortCode: "MGN",
    province: "Western Province",
    district: "Karongi",
    type: StopType.TOWN,
    aliases: ["mugonero"],
    popularityScore: 40
  },
  {
    canonicalName: "Nyamasheke",
    displayName: "Nyamasheke",
    shortCode: "NYS",
    province: "Western Province",
    district: "Nyamasheke",
    type: StopType.TOWN,
    aliases: ["nyamasheke"],
    popularityScore: 65
  },
  {
    canonicalName: "Bushenge",
    displayName: "Bushenge",
    shortCode: "BSH",
    province: "Western Province",
    district: "Nyamasheke",
    type: StopType.TOWN,
    aliases: ["bushenge"],
    popularityScore: 45
  },
  {
    canonicalName: "Karengera",
    displayName: "Karengera",
    shortCode: "KRN",
    province: "Western Province",
    district: "Nyamasheke",
    type: StopType.TOWN,
    aliases: ["karengera"],
    popularityScore: 40
  },
  {
    canonicalName: "Congo Nile",
    displayName: "Congo Nile",
    shortCode: "CNL",
    province: "Western Province",
    district: "Karongi",
    type: StopType.LANDMARK,
    aliases: ["congo nile", "congo nile trail", "congo-nile"],
    popularityScore: 35
  },
  {
    canonicalName: "Rutsiro",
    displayName: "Rutsiro",
    shortCode: "RTS",
    province: "Western Province",
    district: "Rutsiro",
    type: StopType.TOWN,
    aliases: ["rutsiro"],
    popularityScore: 50
  },

  // ---------------------------------------------------------------------------
  // SOUTHERN / WESTERN EXTRA DISTRICT TOWNS
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Kamonyi",
    displayName: "Kamonyi",
    shortCode: "KMY",
    province: "Southern Province",
    district: "Kamonyi",
    type: StopType.TOWN,
    aliases: ["kamonyi"],
    popularityScore: 60
  },
  {
    canonicalName: "Runda",
    displayName: "Runda",
    shortCode: "RND",
    province: "Southern Province",
    district: "Kamonyi",
    type: StopType.TOWN,
    aliases: ["runda"],
    popularityScore: 40
  },
  {
    canonicalName: "Rugarika",
    displayName: "Rugarika",
    shortCode: "RGR",
    province: "Southern Province",
    district: "Kamonyi",
    type: StopType.TOWN,
    aliases: ["rugarika"],
    popularityScore: 35
  },
  {
    canonicalName: "Remera Rukoma",
    displayName: "Remera Rukoma",
    shortCode: "RRK",
    province: "Southern Province",
    district: "Kamonyi",
    type: StopType.TOWN,
    aliases: ["remera rukoma"],
    popularityScore: 35
  },
  {
    canonicalName: "Kayenzi",
    displayName: "Kayenzi",
    shortCode: "KYZ",
    province: "Southern Province",
    district: "Kamonyi",
    type: StopType.TOWN,
    aliases: ["kayenzi"],
    popularityScore: 35
  },
  {
    canonicalName: "Buhanda",
    displayName: "Buhanda",
    shortCode: "BHD",
    province: "Southern Province",
    district: "Ruhango",
    type: StopType.TOWN,
    aliases: ["buhanda"],
    popularityScore: 35
  },
  {
    canonicalName: "Kaduha",
    displayName: "Kaduha",
    shortCode: "KDH",
    province: "Southern Province",
    district: "Nyamagabe",
    type: StopType.TOWN,
    aliases: ["kaduha"],
    popularityScore: 40
  },
  {
    canonicalName: "Gasarenda",
    displayName: "Gasarenda",
    shortCode: "GSR",
    province: "Southern Province",
    district: "Nyamagabe",
    type: StopType.TOWN,
    aliases: ["gasarenda"],
    popularityScore: 45
  },
  {
    canonicalName: "Muganza",
    displayName: "Muganza",
    shortCode: "MGZ",
    province: "Southern Province",
    district: "Nyaruguru",
    type: StopType.TOWN,
    aliases: ["muganza"],
    popularityScore: 35
  },
  {
    canonicalName: "Munini",
    displayName: "Munini",
    shortCode: "MNN",
    province: "Southern Province",
    district: "Nyaruguru",
    type: StopType.TOWN,
    aliases: ["munini"],
    popularityScore: 35
  },

  // ---------------------------------------------------------------------------
  // REMAINING PROVINCE / DISTRICT HUBS
  // ---------------------------------------------------------------------------
  {
    canonicalName: "Gasabo",
    displayName: "Gasabo",
    shortCode: "GSB",
    province: "Kigali City",
    district: "Gasabo",
    type: StopType.TOWN,
    aliases: ["gasabo"],
    popularityScore: 40
  },
  {
    canonicalName: "Nyarugenge",
    displayName: "Nyarugenge",
    shortCode: "NYR",
    province: "Kigali City",
    district: "Nyarugenge",
    type: StopType.TOWN,
    aliases: ["nyarugenge", "kigali downtown"],
    popularityScore: 55
  },
  {
    canonicalName: "Rutsiro Centre",
    displayName: "Rutsiro Centre",
    shortCode: "RTC",
    province: "Western Province",
    district: "Rutsiro",
    type: StopType.TOWN,
    aliases: ["rutsiro centre", "rutsiro center"],
    popularityScore: 35
  },
  {
    canonicalName: "Musanze Bus Park",
    displayName: "Musanze Bus Park",
    shortCode: "MBP",
    province: "Northern Province",
    district: "Musanze",
    type: StopType.TERMINAL,
    aliases: ["musanze bus park", "musanze bus station", "musanze terminal"],
    popularityScore: 75
  },
  {
    canonicalName: "Rubavu Main Station",
    displayName: "Rubavu Main Station",
    shortCode: "RMS",
    province: "Western Province",
    district: "Rubavu",
    type: StopType.TERMINAL,
    aliases: ["rubavu main station", "rubavu bus station", "gisenyi bus station"],
    popularityScore: 75
  },
  {
    canonicalName: "Huye Bus Station",
    displayName: "Huye Bus Station",
    shortCode: "HBS",
    province: "Southern Province",
    district: "Huye",
    type: StopType.TERMINAL,
    aliases: ["huye bus station", "huye terminal", "butare bus station"],
    popularityScore: 75
  },
  {
    canonicalName: "Muhanga Bus Station",
    displayName: "Muhanga Bus Station",
    shortCode: "MBS",
    province: "Southern Province",
    district: "Muhanga",
    type: StopType.TERMINAL,
    aliases: ["muhanga bus station", "muhanga terminal", "gitarama bus station"],
    popularityScore: 70
  },
  {
    canonicalName: "Kayonza Bus Station",
    displayName: "Kayonza Bus Station",
    shortCode: "KBS",
    province: "Eastern Province",
    district: "Kayonza",
    type: StopType.TERMINAL,
    aliases: ["kayonza bus station", "kayonza terminal"],
    popularityScore: 70
  },
  {
    canonicalName: "Nyagatare Bus Station",
    displayName: "Nyagatare Bus Station",
    shortCode: "NBS",
    province: "Eastern Province",
    district: "Nyagatare",
    type: StopType.TERMINAL,
    aliases: ["nyagatare bus station", "nyagatare terminal"],
    popularityScore: 70
  },
  {
    canonicalName: "Kamembe Bus Station",
    displayName: "Kamembe Bus Station",
    shortCode: "KMS",
    province: "Western Province",
    district: "Rusizi",
    type: StopType.TERMINAL,
    aliases: ["kamembe bus station", "kamembe terminal", "cyangugu bus station"],
    popularityScore: 70
  }
];

async function seedStops() {
  for (const stop of RWANDA_STOPS) {
    await prisma.stop.upsert({
      where: {
        shortCode: stop.shortCode
      },
      update: {
        canonicalName: stop.canonicalName,
        displayName: stop.displayName,
        province: stop.province,
        district: stop.district ?? null,
        type: stop.type,
        latitude: null,
        longitude: null,
        aliases: Array.from(
          new Set(
            [
              stop.canonicalName,
              stop.displayName,
              stop.shortCode,
              ...stop.aliases
            ]
              .map((value) => value.trim().toLowerCase())
              .filter(Boolean)
          )
        ),
        popularityScore: stop.popularityScore ?? 0,
        isActive: true
      },
      create: {
        canonicalName: stop.canonicalName,
        displayName: stop.displayName,
        shortCode: stop.shortCode,
        province: stop.province,
        district: stop.district ?? null,
        type: stop.type,
        latitude: null,
        longitude: null,
        aliases: Array.from(
          new Set(
            [
              stop.canonicalName,
              stop.displayName,
              stop.shortCode,
              ...stop.aliases
            ]
              .map((value) => value.trim().toLowerCase())
              .filter(Boolean)
          )
        ),
        popularityScore: stop.popularityScore ?? 0,
        isActive: true
      }
    });
  }

  console.log(`Seeded/updated ${RWANDA_STOPS.length} stops with NULL coordinates.`);
}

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

  await seedStops();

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
    tripStaffId: tripStaff.id,
    stopsSeeded: RWANDA_STOPS.length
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