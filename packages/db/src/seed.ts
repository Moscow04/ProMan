import { PrismaClient, Department } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await prisma.apiKey.deleteMany();
  await prisma.integration.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.risk.deleteMany();
  await prisma.portfolioSnapshot.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.cABVote.deleteMany();
  await prisma.cABDecision.deleteMany();
  await prisma.cABMeeting.deleteMany();
  await prisma.changeRequest.deleteMany();
  await prisma.notificationPreference.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.taskDependency.deleteMany();
  await prisma.taskApproval.deleteMany();
  await prisma.taskAssignment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.projectTemplate.deleteMany();
  await prisma.reportingLine.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.role.deleteMany();
  await prisma.user.deleteMany();

  // ── Roles ──────────────────────────────────────────────
  const rolesData = [
    { name: 'SUPER_ADMIN' },
    { name: 'CEO' },
    { name: 'CPO', department: Department.PRODUCT },
    { name: 'CTO', department: Department.ENGINEERING },
    { name: 'CBO', department: Department.BRAND },
    { name: 'COO', department: Department.CROSS_CUTTING },
    { name: 'PRODUCT_LEAD', department: Department.PRODUCT },
    { name: 'PRODUCT_MANAGER', department: Department.PRODUCT },
    { name: 'ENGINEERING_LEAD', department: Department.ENGINEERING },
    { name: 'SENIOR_BACKEND', department: Department.ENGINEERING },
    { name: 'SENIOR_FRONTEND', department: Department.ENGINEERING },
    { name: 'BACKEND_DEVELOPER', department: Department.ENGINEERING },
    { name: 'FRONTEND_DEVELOPER', department: Department.ENGINEERING },
    { name: 'QA_LEAD', department: Department.ENGINEERING },
    { name: 'QA_ENGINEER', department: Department.ENGINEERING },
    { name: 'CLOUD_DEVOPS_LEAD', department: Department.ENGINEERING },
    { name: 'CLOUD_DEVOPS_ENGINEER', department: Department.ENGINEERING },
    { name: 'BRAND_LEAD', department: Department.BRAND },
    { name: 'BRAND_DESIGNER', department: Department.BRAND },
    { name: 'BA_LEAD', department: Department.BUSINESS_ANALYSIS },
    { name: 'BUSINESS_ANALYST', department: Department.BUSINESS_ANALYSIS },
  ];

  const roles: Record<string, string> = {};
  for (const r of rolesData) {
    const created = await prisma.role.create({ data: r });
    roles[created.name] = created.id;
  }

  // ── Reporting Lines ────────────────────────────────────
  const reportingLines = [
    ['PRODUCT_MANAGER', 'PRODUCT_LEAD'],
    ['PRODUCT_LEAD', 'CPO'],
    ['SENIOR_BACKEND', 'ENGINEERING_LEAD'],
    ['SENIOR_FRONTEND', 'ENGINEERING_LEAD'],
    ['BACKEND_DEVELOPER', 'SENIOR_BACKEND'],
    ['FRONTEND_DEVELOPER', 'SENIOR_FRONTEND'],
    ['QA_ENGINEER', 'QA_LEAD'],
    ['QA_LEAD', 'ENGINEERING_LEAD'],
    ['CLOUD_DEVOPS_ENGINEER', 'CLOUD_DEVOPS_LEAD'],
    ['CLOUD_DEVOPS_LEAD', 'ENGINEERING_LEAD'],
    ['ENGINEERING_LEAD', 'CTO'],
    ['BRAND_DESIGNER', 'BRAND_LEAD'],
    ['BRAND_LEAD', 'CBO'],
    ['BUSINESS_ANALYST', 'BA_LEAD'],
    ['BA_LEAD', 'COO'],
    ['CPO', 'CEO'],
    ['CTO', 'CEO'],
    ['CBO', 'CEO'],
    ['COO', 'CEO'],
  ];

  for (const [roleName, reportsToName] of reportingLines) {
    await prisma.reportingLine.create({
      data: {
        roleId: roles[roleName],
        reportsToRoleId: roles[reportsToName],
      },
    });
  }

  // ── Users ──────────────────────────────────────────────
  const hash = (pw: string) => bcrypt.hashSync(pw, 10);

  const usersData = [
    { email: 'admin@tektariq.com', name: 'Super Admin', passwordHash: hash('admin123'), role: 'SUPER_ADMIN' },
    { email: 'ceo@tektariq.com', name: 'Alex CEO', passwordHash: hash('ceo123'), role: 'CEO' },
    { email: 'cpo@tektariq.com', name: 'Jordan CPO', passwordHash: hash('cpo123'), role: 'CPO' },
    { email: 'cto@tektariq.com', name: 'Taylor CTO', passwordHash: hash('cto123'), role: 'CTO' },
    { email: 'cbo@tektariq.com', name: 'Morgan CBO', passwordHash: hash('cbo123'), role: 'CBO' },
    { email: 'coo@tektariq.com', name: 'Casey COO', passwordHash: hash('coo123'), role: 'COO' },
    { email: 'eng-lead@tektariq.com', name: 'Riley Eng Lead', passwordHash: hash('eng123'), role: 'ENGINEERING_LEAD' },
    { email: 'pm@tektariq.com', name: 'Sam PM', passwordHash: hash('pm123'), role: 'PRODUCT_MANAGER' },
    { email: 'dev@tektariq.com', name: 'Dev Dev', passwordHash: hash('dev123'), role: 'BACKEND_DEVELOPER' },
    { email: 'designer@tektariq.com', name: 'Designer D', passwordHash: hash('design123'), role: 'BRAND_DESIGNER' },
  ];

  const users: Record<string, string> = {};
  for (const u of usersData) {
    const { role, ...userData } = u;
    const user = await prisma.user.create({ data: userData });
    await prisma.userRole.create({
      data: { userId: user.id, roleId: roles[role] },
    });
    users[role] = user.id;
  }

  // ── Projects ───────────────────────────────────────────
  const project1 = await prisma.project.create({
    data: {
      name: 'Tektariq Platform MVP',
      status: 'ACTIVE' as any,
      productOwnerId: users['CPO'],
      targetStartDate: new Date('2026-01-01'),
      targetEndDate: new Date('2026-06-30'),
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Brand Refresh Q2',
      status: 'DRAFT' as any,
      productOwnerId: users['CBO'],
      targetStartDate: new Date('2026-04-01'),
      targetEndDate: new Date('2026-08-31'),
    },
  });

  // ── Project Members ────────────────────────────────────
  await prisma.projectMember.createMany({
    data: [
      { projectId: project1.id, userId: users['CPO'], role: 'Product Owner', allocationPct: 50 },
      { projectId: project1.id, userId: users['ENGINEERING_LEAD'], role: 'Tech Lead', allocationPct: 80 },
      { projectId: project1.id, userId: users['PRODUCT_MANAGER'], role: 'Product Manager', allocationPct: 100 },
      { projectId: project1.id, userId: users['BACKEND_DEVELOPER'], role: 'Developer', allocationPct: 100 },
      { projectId: project2.id, userId: users['CBO'], role: 'Brand Owner', allocationPct: 60 },
      { projectId: project2.id, userId: users['BRAND_DESIGNER'], role: 'Designer', allocationPct: 100 },
    ],
  });

  // ── Tasks for Project 1 ────────────────────────────────
  const task1 = await prisma.task.create({
    data: {
      projectId: project1.id,
      module: 'ENGINEERING' as any,
      discipline: 'BACKEND' as any,
      title: 'Set up PostgreSQL schema with Prisma',
      description: 'Initialize the database schema and Prisma client for the platform.',
      status: 'DONE',
      assigneeId: users['BACKEND_DEVELOPER'],
    },
  });

  const task2 = await prisma.task.create({
    data: {
      projectId: project1.id,
      module: 'ENGINEERING' as any,
      discipline: 'FRONTEND' as any,
      title: 'Implement authentication UI',
      description: 'Build login, register, and password-reset screens.',
      status: 'IN_PROGRESS',
      assigneeId: users['BACKEND_DEVELOPER'],
      dueDate: new Date('2026-03-15'),
    },
  });

  const task3 = await prisma.task.create({
    data: {
      projectId: project1.id,
      module: 'PRODUCT' as any,
      title: 'Draft PRD for MVP',
      description: 'Write the product requirements document covering all core features.',
      status: 'LEAD_APPROVED',
      assigneeId: users['PRODUCT_MANAGER'],
    },
  });

  // ── Task Dependencies ──────────────────────────────────
  await prisma.taskDependency.create({
    data: {
      taskId: task2.id,
      dependsOnTaskId: task1.id,
      type: 'BLOCKS' as any,
    },
  });

  console.log('Seeding complete!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
