import { signIn } from "@/lib/auth/config";
import { redirect } from "next/navigation";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error: errorParam } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-800">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Enso Ledger
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Sign in with your email
          </p>
        </div>
        {errorParam === "DatabaseConnection" && (
          <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
            Database connection failed. For local dev: run{" "}
            <code className="rounded bg-amber-100 px-1 dark:bg-amber-800">
              bun run db:start
            </code>{" "}
            and ensure <code className="rounded bg-amber-100 px-1 dark:bg-amber-800">DATABASE_URL</code> in{" "}
            <code className="rounded bg-amber-100 px-1 dark:bg-amber-800">apps/web/.env.local</code> matches (user: enso, password: enso_dev_password).
          </div>
        )}
        <form
          action={async (formData) => {
            "use server";
            try {
              await signIn("email", {
                email: formData.get("email") as string,
                redirectTo: "/dashboard",
              });
            } catch (err) {
              const message = err instanceof Error ? err.message : String(err);
              const cause = err instanceof Error && err.cause ? String(err.cause) : "";
              const isDbError =
                message.includes("AdapterError") ||
                cause.includes("password authentication failed") ||
                cause.includes("PostgresError") ||
                cause.includes("ECONNREFUSED");
              if (isDbError) {
                redirect("/sign-in?error=DatabaseConnection");
              }
              throw err;
            }
          }}
          className="space-y-6"
        >
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="you@example.com"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 px-4 py-2 font-semibold text-white shadow-lg transition hover:from-blue-600 hover:to-purple-600"
          >
            Send magic link
          </button>
        </form>
      </div>
    </div>
  );
}
