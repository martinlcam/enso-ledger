import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { BottomNav } from "@/components/bottom-nav";
import { signOut } from "@/lib/auth/config";
import { Button } from "@enso-ledger/ui";

export default async function ProfilePage() {
  const session = await auth();

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 pb-20">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">
          Profile
        </h1>
        <div className="space-y-4">
          <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-2 text-lg font-semibold">Account Information</h2>
            <p className="text-gray-600 dark:text-gray-400">
              <strong>Email:</strong> {session.user?.email}
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              <strong>Name:</strong> {session.user?.name || "Not set"}
            </p>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <Button type="submit" variant="destructive" className="w-full">
              Sign Out
            </Button>
          </form>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
