import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prismaPackage from "@prisma/client";

const {
  PrismaClient,
  RequestStatus,
  ReturnReason,
  Resolution,
} = prismaPackage;

const prisma = new PrismaClient();

const customers = [
  ['Aisha Khan', 'aisha.khan@example.com', '+91 98765 10001'],
  ['Rohan Mehta', 'rohan.mehta@example.com', '+91 98765 10002'],
  ['Priya Shah', 'priya.shah@example.com', '+91 98765 10003'],
  ['Vikram Singh', 'vikram.singh@example.com', '+91 98765 10004'],
  ['Neha Kapoor', 'neha.kapoor@example.com', '+91 98765 10005'],
  ['Arjun Nair', 'arjun.nair@example.com', '+91 98765 10006']
];

const items = [
  ['Memory Foam Pillow', 'FRD-PIL-001'],
  ['Cooling Mattress Topper', 'FRD-TOP-002'],
  ['Orthopedic Seat Cushion', 'FRD-CUS-003'],
  ['Travel Neck Pillow', 'FRD-TRV-004'],
  ['Contour Pillow Cover', 'FRD-COV-005']
];

const reasons = Object.values(ReturnReason);
const statuses = Object.values(RequestStatus);

async function main() {
  const email = process.env.SEED_AGENT_EMAIL ?? 'agent@return-desk.local';
  const password = process.env.SEED_AGENT_PASSWORD ?? 'ChangeMe123!';
  const passwordHash = await bcrypt.hash(password, 12);

  const agent = await prisma.agent.upsert({
    where: { email },
    update: { name: 'Alex Morgan', passwordHash },
    create: { name: 'Alex Morgan', email, passwordHash }
  });

  await prisma.note.deleteMany();
  await prisma.returnRequest.deleteMany();

  const createdRequests = [];
  for (let index = 0; index < 30; index += 1) {
    const [customerName, customerEmail, customerPhone] = customers[index % customers.length];
    const [itemName, itemSku] = items[index % items.length];
    const status = statuses[index % statuses.length];
    const resolution = status === RequestStatus.APPROVED || status === RequestStatus.COMPLETED
      ? [Resolution.REFUND, Resolution.REPLACEMENT, Resolution.STORE_CREDIT][index % 3]
      : null;

    const request = await prisma.returnRequest.create({
      data: {
        reference: `RET-202611-${String(index + 1).padStart(4, '0')}`,
        customerName,
        customerEmail,
        customerPhone,
        orderReference: `ORD-${String(10001 + index).padStart(6, '0')}`,
        itemName,
        itemSku,
        quantity: (index % 3) + 1,
        reason: reasons[index % reasons.length],
        status,
        resolution,
        refundAmount: resolution === Resolution.REFUND ? (499 + index * 10).toFixed(2) : null,
        createdById: agent.id,
        createdAt: new Date(Date.now() - (30 - index) * 86_400_000)
      }
    });
    createdRequests.push(request);
  }

  for (const [index, request] of createdRequests.entries()) {
    if (index % 3 === 0) {
      await prisma.note.create({
        data: {
          returnRequestId: request.id,
          authorId: agent.id,
          body: index % 2 === 0 ? 'Customer contacted; supporting details recorded.' : 'Request reviewed by the returns desk.'
        }
      });
    }
  }

  console.log(`Seeded ${createdRequests.length} return requests and agent ${email}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
