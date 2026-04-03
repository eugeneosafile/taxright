import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding admin addresses...");

  // Check if admin addresses already exist
  const existingSupport = await prisma.adminAddress.findFirst({
    where: { 
      purpose: {
        equals: "support",
        mode: "insensitive",
      },
    },
  });

  const existingFiling = await prisma.adminAddress.findFirst({
    where: { 
      purpose: {
        equals: "filing assistance",
        mode: "insensitive",
      },
    },
  });

  if (!existingSupport) {
    await prisma.adminAddress.create({
      data: {
        email: "support@taxright.io",
        purpose: "support",
      },
    });
    console.log("✓ Created support admin address: support@taxright.io");
  } else {
    console.log("✓ Support admin address already exists");
  }

  if (!existingFiling) {
    await prisma.adminAddress.create({
      data: {
        email: "filing@taxright.io",
        purpose: "filing assistance",
      },
    });
    console.log("✓ Created filing assistance admin address: filing@taxright.io");
  } else {
    console.log("✓ Filing assistance admin address already exists");
  }

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

