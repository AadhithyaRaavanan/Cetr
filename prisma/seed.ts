import "dotenv/config";
import argon2 from "argon2";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const seedEmail = process.env.ADMIN_SEED_EMAIL;
  const seedPassword = process.env.ADMIN_SEED_PASSWORD;

  if (!seedEmail || !seedPassword) {
    throw new Error(
      "ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD must be set in .env to seed a dev admin account."
    );
  }

  const passwordHash = await argon2.hash(seedPassword);

  const admin = await prisma.admin.upsert({
    where: { email: seedEmail },
    update: {},
    create: {
      email: seedEmail,
      passwordHash,
      name: "Development Admin",
      role: "SUPER_ADMIN",
    },
  });
  console.log(`Seeded admin: ${admin.email}`);

  const template = await prisma.certificateTemplate.upsert({
    where: { slug: "egalaiva-default" },
    update: {},
    create: {
      name: "Egalaiva Default",
      slug: "egalaiva-default",
      componentKey: "egalaiva-default",
      organizationName: "Egalaiva Softskills Pvt. Ltd.",
      logoUrl: "/logo.png",
      sealUrl: "/badge.png",
      titleText: "Certificate of Completion",
      signerName: "Aadhithya S",
      signerTitle: "Director, Egalaiva Softskills Pvt. Ltd.",
    },
  });
  console.log(`Seeded certificate template: ${template.slug}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
