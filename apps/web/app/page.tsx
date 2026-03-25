import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function HomePage() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-purple-600">
      <main className="container mx-auto px-4 text-center">
        <h1 className="mb-6 text-6xl font-black text-white">
          Enso Ledger
        </h1>
        <p className="mb-8 text-xl text-white/90">
          Expense sharing made simple. Split bills, track debts, and settle up
          effortlessly.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/sign-in"
            className="rounded-full bg-white px-8 py-3 font-semibold text-purple-600 shadow-lg transition hover:bg-gray-100"
          >
            Get Started
          </Link>
        </div>
      </main>
    </div>
  );
}
