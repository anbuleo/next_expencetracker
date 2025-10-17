'use server';
import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';

async function getBestWorstExpense(): Promise<{
  bestExpense?: number;
  worstExpense?: number;
  error?: string;
}> {
  const { userId: clerkUserId } = await auth();

  if (!clerkUserId) return { error: 'User not found' };

  try {
    const user = await db.user.findUnique({ where: { clerkUserId } });
    if (!user) return { error: 'User not found in database' };

    const records = await db.record.findMany({
      where: { userId: user.id },
      select: { amount: true },
    });

    if (records.length === 0) return { bestExpense: 0, worstExpense: 0 };

    const amounts = records.map((r) => r.amount);
    return { bestExpense: Math.max(...amounts), worstExpense: Math.min(...amounts) };
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Database error';
    console.error('Error fetching expense amounts:', errMsg);
    return { error: errMsg };
  }
}

export default getBestWorstExpense;
