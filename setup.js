const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  //  roles
  await prisma.role.upsert({ where: { id: 1 }, update: {}, create: { id: 1, name: "MANAGER" } });
  await prisma.role.upsert({ where: { id: 2 }, update: {}, create: { id: 2, name: "SUPPORT" } });
  await prisma.role.upsert({ where: { id: 3 }, update: {}, create: { id: 3, name: "USER" } });

  // admin
  const password = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@test.com" },
    update: {},
    create: {
      id: 100,
      name: "Admin",
      email: "admin@test.com", 
      password: password,
      roleId: 1
    }
  });

  console.log("Setup done!");
  console.log("Login: admin@test.com / admin123");
}

main().finally(() => prisma.$disconnect());