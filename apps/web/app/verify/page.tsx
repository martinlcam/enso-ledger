export default function VerifyPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-800">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Check your email
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            A sign in link has been sent to your email address.
          </p>
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-500">
            Please check your inbox and click the link to sign in.
          </p>
        </div>
      </div>
    </div>
  );
}
