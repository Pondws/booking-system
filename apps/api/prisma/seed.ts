import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const slug = process.env.DEFAULT_SHOP_SLUG ?? "demo-shop";
  const shop = await prisma.shop.upsert({
    where: { slug },
    update: {},
    create: { slug, name: "ร้านตัวอย่าง", timezone: "Asia/Bangkok" },
  });
  console.log(`shop: ${shop.slug} (${shop.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
