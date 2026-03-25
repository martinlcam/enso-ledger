import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { JoinGroupContent } from "@/components/join-group-content";

export default async function JoinGroupPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const session = await auth();
  const { code } = await params;

  if (!session) {
    redirect(`/sign-in?callbackUrl=/join/${code}`);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      <JoinGroupContent inviteCode={code} />
    </div>
  );
}

