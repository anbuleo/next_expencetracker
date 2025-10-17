'use server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

interface RecordData {
  text: string;
  amount: number;
  category: string;
  date: string;
}

interface RecordResult {
  data?: RecordData;
  error?: string;
}

async function addExpenseRecord(formData: FormData): Promise<RecordResult> {
  const textValue = formData.get('text');
  const amountValue = formData.get('amount');
  const categoryValue = formData.get('category');
  const dateValue = formData.get('date');

  if (!textValue || !amountValue || !categoryValue || !dateValue) {
    return { error: 'Text, amount, category, or date is missing' };
  }

  const text = textValue.toString();
  const amount = parseFloat(amountValue.toString());
  const category = categoryValue.toString();
  let date: string;

  try {
    const [year, month, day] = dateValue.toString().split('-');
    const dateObj = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0));
    date = dateObj.toISOString();
  } catch {
    return { error: 'Invalid date format' };
  }

  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) return { error: 'User not found' };

  // find your actual user in DB
  const user = await db.user.findUnique({ where: { clerkUserId } });
  if (!user) return { error: 'User not found in database' };

  try {
    const createdRecord = await db.record.create({
      data: {
        text,
        amount,
        category,
        date,
        userId: user.id, // ✅ correct reference
      },
    });

    const recordData: RecordData = {
      text: createdRecord.text,
      amount: createdRecord.amount,
      category: createdRecord.category,
      date: createdRecord.date.toISOString(),
    };

    revalidatePath('/');
    console.log('Expense record added successfully!');
    return { data: recordData };
  } catch (error: any) {
    console.error('Error adding expense record:', error.message, error.stack);
    return { error: error.message || 'An unexpected error occurred while adding the expense record.' };
  }
}

export default addExpenseRecord;
