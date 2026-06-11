import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  { name: "Mechanical Keyboard", sku: "KB-001", price: "89.99", stockQuantity: 25, category: "Peripherals" },
  { name: "Wireless Mouse", sku: "MS-001", price: "39.50", stockQuantity: 60, category: "Peripherals" },
  { name: '27" 4K Monitor', sku: "MON-27-4K", price: "329.00", stockQuantity: 8, category: "Displays" },
  { name: "USB-C Hub", sku: "HUB-7P", price: "49.99", stockQuantity: 3, category: "Accessories" },
  { name: "Laptop Stand", sku: "STND-01", price: "24.95", stockQuantity: 0, category: "Accessories" },
];

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();

  for (const p of products) {
    await prisma.product.create({ data: p });
  }
  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
