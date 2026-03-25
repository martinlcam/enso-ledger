import { Suspense } from "react";
import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { BottomNav } from "@/components/bottom-nav";
import { FloatingActionButton } from "@/components/floating-action-button";
import { GroupsContent } from "@/components/groups-content";

export default async function GroupsPage() {
  const session = await auth();

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 pb-20">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">
          Groups
        </h1>
        <Suspense fallback={<div className="text-gray-500">Loading...</div>}>
          <GroupsContent />
        </Suspense>
      </div>
      <FloatingActionButton />
      <BottomNav />
    </div>
  );
}
