import { prisma } from '../config/db.js';
import { OrderStatus } from '@prisma/client';

export async function getDataStats() {
  const tableNames = ['User', 'Product', 'Order', 'OrderItem'];
  const tables = await Promise.all(
    tableNames.map(async (name) => {
      const count = await prisma.$queryRawUnsafe<{ count: bigint }[]>(`SELECT COUNT(*)::bigint as count FROM "${name}"`);
      return { name, rowCount: Number(count[0].count) };
    })
  );

  const sampleUsers = await prisma.user.findMany({ take: 3 });

  return {
    tables,
    sample: sampleUsers
  };
}

export async function getUsers() {
  const users = await prisma.user.findMany({
    include: {
      orders: true
    },
    take: 20
  });

  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    orderCount: user.orders.length,
    totalSpend: user.orders.reduce((sum, order) => sum + order.totalAmount, 0)
  }));
}

export async function searchOrdersByDateRange(startDate: string, endDate: string) {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: {
        gte: start,
        lte: end
      },
      status: {
        not: OrderStatus.CANCELLED
      }
    },
    include: {
      user: true,
      items: {
        include: {
          product: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  return {
    totalOrders: orders.length,
    totalRevenue,
    orders: orders.map((order) => ({
      id: order.id,
      user: {
        id: order.user.id,
        name: order.user.name
      },
      createdAt: order.createdAt,
      status: order.status,
      totalAmount: order.totalAmount,
      items: order.items.map((item) => ({
        id: item.id,
        product: item.product.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      }))
    }))
  };
}

export function createSupportTicket(subject: string, description: string) {
  const ticketId = `TICKET-${Math.floor(Math.random() * 9000 + 1000)}`;
  const createdAt = new Date().toISOString();

  console.log('Simulating Jira ticket creation', { ticketId, subject });

  return {
    id: ticketId,
    subject,
    status: 'OPEN',
    createdAt,
    description
  };
}
