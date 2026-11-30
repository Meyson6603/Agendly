import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getPostLoginDestination } from "@/services/admin-auth.service";

async function PostLoginRedirectContent(): Promise<never> {
  await connection();
  redirect(await getPostLoginDestination());
}

export default function PostLoginRedirectPage() {
  return (
    <Suspense fallback={null}>
      <PostLoginRedirectContent />
    </Suspense>
  );
}
