'use server';

import { checkUser } from '@/lib/checkUser';
import { db } from '@/lib/db';
import { generateAIAnswer, ExpenseRecord } from '@/lib/ai';

export async function generateInsightAnswer(question: string): Promise<string> {
  try {
    // Validate input
    if (!question || typeof question !== 'string' || question.trim().length < 3) {
      return 'Please ask a specific question about your expenses.';
    }

    const user = await checkUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Fetch recent user expenses
    let expenses = [];
    try {
      expenses = await db.record.findMany({
        where: {
          userId: user.clerkUserId,
          createdAt: { gte: thirtyDaysAgo },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
    } catch (dbError) {
      console.error('Database fetch error:', dbError);
      return 'There was a problem fetching your expense data.';
    }

    if (expenses.length === 0) {
      return "You haven't added any expenses in the last 30 days. Try adding some to get personalized insights.";
    }

    const expenseData: ExpenseRecord[] = expenses.map((expense) => ({
      id: expense.id,
      amount: expense.amount,
      category: expense.category || 'Other',
      description: expense.text,
      date: expense.createdAt.toISOString(),
    }));

    // Generate AI answer
    const answer = await generateAIAnswer(question, expenseData);
    return answer;
  } catch (error) {
    console.error('Error generating insight answer:', {
      question,
      error,
    });
    return "I'm unable to provide a detailed answer at the moment. Please try again later.";
  }
}
