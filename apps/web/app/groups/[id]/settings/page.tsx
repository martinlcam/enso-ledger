import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { BottomNav } from "@/components/bottom-nav";
import { GroupSettingsContent } from "@/components/group-settings-content";
import Link from "next/link";
import { Button } from "@enso-ledger/ui";
import { ArrowLeft } from "lucide-react";

export default async function GroupSettingsPage({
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
        <Link href={`/groups/${id}`}>
          <Button variant="ghost" size="sm" className="mb-4 -ml-2">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to group
          </Button>
        </Link>
        <GroupSettingsContent groupId={id} />
      </div>
      <BottomNav />
    </div>
  );
}
