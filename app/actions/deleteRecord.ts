'use server';
import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

async function deleteRecord(recordId: string): Promise<{
  message?: string;
  error?: string;
}> {
  const { userId: clerkUserId } = await auth(); // Clerk ID
  if (!clerkUserId) {
    return { error: 'User not found' };
  }

  try {
    // Map Clerk ID to Prisma User ID
    const user = await db.user.findUnique({
      where: { clerkUserId },
    });

    if (!user) {
      return { error: 'User not found in DB' };
    }

    // Fetch the record
    const record = await db.record.findUnique({
      where: { id: recordId },
    });

    if (!record) {
      return { error: 'Record not found' };
    }

    if (record.userId !== user.id) {
      return { error: 'Unauthorized: Cannot delete this record' };
    }

    // Delete the record
    await db.record.delete({
      where: { id: recordId },
    });

    revalidatePath('/');

    return { message: 'Record deleted successfully' };
  } catch (error) {
    console.error('Error deleting record:', error);
    return { error: 'Database error' };
  }
}

export default deleteRecord;
