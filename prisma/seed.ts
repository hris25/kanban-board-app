import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Starting database seed...")

  // Create sample user profile (this would normally be created through Supabase Auth)
  const sampleUserId = "550e8400-e29b-41d4-a716-446655440099"

  const user = await prisma.profile.upsert({
    where: { id: sampleUserId },
    update: {},
    create: {
      id: sampleUserId,
      email: "demo@example.com",
      fullName: "Demo User",
      role: "ADMIN",
    },
  })

  console.log("👤 Created user:", user.email)

  // Create sample board
  const board = await prisma.board.upsert({
    where: { id: "550e8400-e29b-41d4-a716-446655440000" },
    update: {},
    create: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      title: "Product Development",
      description: "Main board for tracking product development tasks",
      createdBy: sampleUserId,
    },
  })

  console.log("📋 Created board:", board.title)

  // Add user as board admin
  await prisma.boardMember.upsert({
    where: {
      boardId_userId: {
        boardId: board.id,
        userId: sampleUserId,
      },
    },
    update: {},
    create: {
      boardId: board.id,
      userId: sampleUserId,
      role: "ADMIN",
    },
  })

  // Create sample columns
  const columns = await Promise.all([
    prisma.column.upsert({
      where: { id: "550e8400-e29b-41d4-a716-446655440001" },
      update: {},
      create: {
        id: "550e8400-e29b-41d4-a716-446655440001",
        boardId: board.id,
        title: "To Do",
        position: 0,
      },
    }),
    prisma.column.upsert({
      where: { id: "550e8400-e29b-41d4-a716-446655440002" },
      update: {},
      create: {
        id: "550e8400-e29b-41d4-a716-446655440002",
        boardId: board.id,
        title: "In Progress",
        position: 1,
      },
    }),
    prisma.column.upsert({
      where: { id: "550e8400-e29b-41d4-a716-446655440003" },
      update: {},
      create: {
        id: "550e8400-e29b-41d4-a716-446655440003",
        boardId: board.id,
        title: "Review",
        position: 2,
      },
    }),
    prisma.column.upsert({
      where: { id: "550e8400-e29b-41d4-a716-446655440004" },
      update: {},
      create: {
        id: "550e8400-e29b-41d4-a716-446655440004",
        boardId: board.id,
        title: "Done",
        position: 3,
      },
    }),
  ])

  console.log("📝 Created columns:", columns.map((c) => c.title).join(", "))

  // Create sample tasks
  const tasks = await Promise.all([
    prisma.task.upsert({
      where: { id: "550e8400-e29b-41d4-a716-446655440010" },
      update: {},
      create: {
        id: "550e8400-e29b-41d4-a716-446655440010",
        columnId: columns[0].id, // To Do
        title: "Design new landing page",
        description: "Create wireframes and mockups for the new landing page",
        priority: "HIGH",
        position: 0,
        createdBy: sampleUserId,
      },
    }),
    prisma.task.upsert({
      where: { id: "550e8400-e29b-41d4-a716-446655440011" },
      update: {},
      create: {
        id: "550e8400-e29b-41d4-a716-446655440011",
        columnId: columns[0].id, // To Do
        title: "Set up authentication system",
        description: "Implement user login and registration functionality",
        priority: "MEDIUM",
        position: 1,
        createdBy: sampleUserId,
      },
    }),
    prisma.task.upsert({
      where: { id: "550e8400-e29b-41d4-a716-446655440012" },
      update: {},
      create: {
        id: "550e8400-e29b-41d4-a716-446655440012",
        columnId: columns[1].id, // In Progress
        title: "Develop API endpoints",
        description: "Create REST API for user management",
        priority: "HIGH",
        position: 0,
        createdBy: sampleUserId,
        assignedTo: sampleUserId,
      },
    }),
    prisma.task.upsert({
      where: { id: "550e8400-e29b-41d4-a716-446655440013" },
      update: {},
      create: {
        id: "550e8400-e29b-41d4-a716-446655440013",
        columnId: columns[2].id, // Review
        title: "Code review for payment system",
        description: "Review and test the new payment integration",
        priority: "URGENT",
        position: 0,
        createdBy: sampleUserId,
      },
    }),
    prisma.task.upsert({
      where: { id: "550e8400-e29b-41d4-a716-446655440014" },
      update: {},
      create: {
        id: "550e8400-e29b-41d4-a716-446655440014",
        columnId: columns[3].id, // Done
        title: "Deploy to production",
        description: "Deploy the latest version to production environment",
        priority: "LOW",
        position: 0,
        createdBy: sampleUserId,
      },
    }),
  ])

  console.log("✅ Created tasks:", tasks.map((t) => t.title).join(", "))

  // Create sample task tags
  const tags = await Promise.all([
    prisma.taskTag.create({
      data: {
        taskId: tasks[0].id,
        name: "Design",
        color: "#3b82f6",
      },
    }),
    prisma.taskTag.create({
      data: {
        taskId: tasks[0].id,
        name: "Frontend",
        color: "#10b981",
      },
    }),
    prisma.taskTag.create({
      data: {
        taskId: tasks[1].id,
        name: "Backend",
        color: "#f59e0b",
      },
    }),
    prisma.taskTag.create({
      data: {
        taskId: tasks[1].id,
        name: "Security",
        color: "#ef4444",
      },
    }),
    prisma.taskTag.create({
      data: {
        taskId: tasks[2].id,
        name: "API",
        color: "#8b5cf6",
      },
    }),
    prisma.taskTag.create({
      data: {
        taskId: tasks[3].id,
        name: "Payment",
        color: "#06b6d4",
      },
    }),
    prisma.taskTag.create({
      data: {
        taskId: tasks[4].id,
        name: "DevOps",
        color: "#84cc16",
      },
    }),
  ])

  console.log("🏷️  Created tags:", tags.length)

  // Create sample activity
  await prisma.activity.create({
    data: {
      boardId: board.id,
      userId: sampleUserId,
      action: "board_created",
      details: {
        boardTitle: board.title,
      },
    },
  })

  console.log("📊 Created sample activity")

  console.log("🎉 Database seed completed successfully!")
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error("❌ Seed failed:", e)
    await prisma.$disconnect()
    process.exit(1)
  })
