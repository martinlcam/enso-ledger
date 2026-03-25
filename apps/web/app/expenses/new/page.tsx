import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { CreateExpenseForm } from "@/components/create-expense-form";

export default async function NewExpensePage() {
  const session = await auth();

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">
          Add Expense
        </h1>
        <CreateExpenseForm />
      </div>
    </div>
  );
}
