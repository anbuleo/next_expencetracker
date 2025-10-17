'use server';
import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';
import { Record } from '@/types/Record';

async function getRecords(): Promise<{ records?: Record[]; error?: string }> {
  const { userId: clerkUserId } = await auth();

  if (!clerkUserId) {
    return { error: 'User not found' };
  }

  try {
    // Find the app user that maps to the Clerk user
    const user = await db.user.findUnique({
      where: { clerkUserId },
    });

    if (!user) {
      return { error: 'User not found in database' };
    }

    // Fetch only that user's records
    const records: Record[] = await db.record.findMany({
      where: { userId: user.id }, // ✅ correct UUID
      orderBy: {
        date: 'desc',
      },
      take: 10,
    });

    return { records };
  } catch (error: any) {
    console.error('Error fetching records:', error.message, error.stack);
    return { error: 'Database error' };
  }
}

export default getRecords;
