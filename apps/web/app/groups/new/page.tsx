import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { BottomNav } from "@/components/bottom-nav";
import { CreateGroupForm } from "@/components/create-group-form";
import Link from "next/link";
import { Button } from "@enso-ledger/ui";
import { ArrowLeft } from "lucide-react";

export default async function NewGroupPage() {
  const session = await auth();

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 pb-20">
      <div className="container mx-auto px-4 py-8">
        <Link href="/groups">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to groups
          </Button>
        </Link>
        <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">
          Create New Group
        </h1>
        <CreateGroupForm />
      </div>
      <BottomNav />
    </div>
  );
}
