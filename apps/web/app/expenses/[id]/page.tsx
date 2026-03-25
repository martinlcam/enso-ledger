import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { BottomNav } from "@/components/bottom-nav";
import { ExpenseDetailContent } from "@/components/expense-detail-content";

export default async function ExpenseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 pb-20">
      <div className="container mx-auto px-4 py-8">
        <ExpenseDetailContent expenseId={id} groupId={null} />
      </div>
      <BottomNav />
    </div>
  );
}
