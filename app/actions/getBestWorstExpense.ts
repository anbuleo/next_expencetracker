'use server';
import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';

async function getBestWorstExpense(): Promise<{
  bestExpense?: number;
  worstExpense?: number;
  error?: string;
}> {
  const { userId: clerkUserId } = await auth();

  if (!clerkUserId) {
    return { error: 'User not found' };
  }

  try {
    // Find your actual app user
    const user = await db.user.findUnique({
      where: { clerkUserId },
    });

    if (!user) {
      return { error: 'User not found in database' };
    }

    // Fetch all records for the authenticated user
    const records = await db.record.findMany({
      where: { userId: user.id }, // ✅ use internal UUID
      select: { amount: true },
    });

    if (records.length === 0) {
      return { bestExpense: 0, worstExpense: 0 };
    }

    const amounts = records.map((record) => record.amount);

    const bestExpense = Math.max(...amounts);
    const worstExpense = Math.min(...amounts);

    return { bestExpense, worstExpense };
  } catch (error: any) {
    console.error('Error fetching expense amounts:', error.message, error.stack);
    return { error: 'Database error' };
  }
}

export default getBestWorstExpense;
