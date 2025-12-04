import { PrismaClient, OrderStatus } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const USERS_COUNT = 50;
const PRODUCTS_COUNT = 100;
const ORDERS_COUNT = 200;

async function main() {
  faker.seed(123);

  console.log('Seeding users...');
  const users = await Promise.all(
    Array.from({ length: USERS_COUNT }).map(async (_, idx) => {
      return prisma.user.create({
        data: {
          name: faker.person.fullName(),
          email: `user${idx}@example.com`,
          createdAt: faker.date.past({ years: 2 })
        }
      });
    })
  );

  console.log('Seeding products...');
  const products = await Promise.all(
    Array.from({ length: PRODUCTS_COUNT }).map(() =>
      prisma.product.create({
        data: {
          name: faker.commerce.productName(),
          category: faker.commerce.department(),
          price: parseFloat(faker.commerce.price({ min: 10, max: 500 }))
        }
      })
    )
  );

  console.log('Seeding orders...');
  for (let i = 0; i < ORDERS_COUNT; i++) {
    const user = faker.helpers.arrayElement(users);
    const itemCount = faker.number.int({ min: 1, max: 5 });
    const selectedProducts = faker.helpers.arrayElements(products, itemCount);
    const status = faker.helpers.arrayElement< OrderStatus >([
      OrderStatus.PENDING,
      OrderStatus.PAID,
      OrderStatus.CANCELLED
    ]);
    const createdAt = faker.date.recent({ days: 120 });

    const orderItemsData = selectedProducts.map((product) => {
      const quantity = faker.number.int({ min: 1, max: 4 });
      return {
        productId: product.id,
        quantity,
        unitPrice: product.price
      };
    });

    const totalAmount = orderItemsData.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    await prisma.order.create({
      data: {
        userId: user.id,
        status,
        createdAt,
        totalAmount,
        items: {
          create: orderItemsData
        }
      }
    });
  }

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
