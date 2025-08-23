import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  await prisma.refreshToken.deleteMany();
  await prisma.todo.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: { email: 'demo@example.com', passwordHash },
  });

  await prisma.todo.createMany({
    data: [
      { userId: user.id, title: 'Learn Node.js', description: 'Follow a step-by-step guide', priority: 'HIGH' },
      { userId: user.id, title: 'Write README', description: 'Document API endpoints', priority: 'MEDIUM' },
      { userId: user.id, title: 'Drink water', description: 'Health first', priority: 'LOW', isCompleted: true },
    ],
  });

  console.log('Seeded demo user: demo@example.com / password123 ✅');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
