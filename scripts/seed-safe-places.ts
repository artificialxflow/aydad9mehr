import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SEED_PLACES = [
  {
    name: "ایستگاه پلیس ۱۰۳ ونک",
    category: "کلانتری و پلیس",
    latitude: 35.757,
    longitude: 51.41,
    phone: "110",
    rating: 4.9,
  },
  {
    name: "داروخانه شبانه‌روزی میرداماد",
    category: "داروخانه شبانه‌روزی",
    latitude: 35.76,
    longitude: 51.425,
    phone: "02122223344",
    rating: 4.8,
  },
  {
    name: "مرکز بهداشت و درمان مطهری",
    category: "بیمارستان و اورژانس",
    latitude: 35.745,
    longitude: 51.43,
    phone: "115",
    rating: 4.7,
  },
  {
    name: "مجموعه امن و خانه حمایت بانوان",
    category: "اورژانس اجتماعی بهزیستی",
    latitude: 35.74,
    longitude: 51.44,
    phone: "123",
    rating: 4.9,
  },
];

async function main() {
  for (const p of SEED_PLACES) {
    const existing = await prisma.safePlace.findFirst({
      where: { name: p.name },
    });
    if (existing) {
      await prisma.safePlace.update({
        where: { id: existing.id },
        data: { ...p, isActive: true },
      });
    } else {
      await prisma.safePlace.create({ data: { ...p, isActive: true } });
    }
  }
  console.log(`Seeded ${SEED_PLACES.length} safe places`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
