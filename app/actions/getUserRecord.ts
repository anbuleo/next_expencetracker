'use server';
import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';
import { Record } from '@/types/Record';

async function getUserRecord(): Promise<{
  record?: number;
  daysWithRecords?: number;
  error?: string;
}> {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) return { error: 'User not found' };

  try {
    const user = await db.user.findUnique({ where: { clerkUserId } });
    if (!user) return { error: 'User not found in database' };

    const records: Record[] = await db.record.findMany({ where: { userId: user.id } });

    const record = records.reduce((sum, r) => sum + r.amount, 0);
    const daysWithRecords = records.filter((r) => r.amount > 0).length;

    return { record, daysWithRecords };
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Database error';
    console.error('Error fetching user record:', errMsg);
    return { error: errMsg };
  }
}

export default getUserRecord;
