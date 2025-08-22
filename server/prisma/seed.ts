import { PrismaClient, Priority } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.todo.deleteMany();

  await prisma.todo.createMany({
    data: [
      {
        title: 'Learn Node.js',
        description: 'Follow a step-by-step guide',
        priority: 'HIGH',
      },
      {
        title: 'Write README',
        description: 'Document API endpoints and usage',
        priority: 'MEDIUM',
      },
      {
        title: 'Drink water',
        description: 'Health first',
        priority: 'LOW',
        isCompleted: true
      }
    ]
  });
  console.log('Seeded sample todos ✅');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
