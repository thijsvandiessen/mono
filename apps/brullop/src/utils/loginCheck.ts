import { getAuth } from "firebase-admin/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { adminApp } from "./firebaseAdmin";

export async function loginCheck() {
  const idToken = (await cookies()).get("idToken")?.value;
  if (!idToken) redirect("/login");

  const auth = getAuth(adminApp());
  try {
    return await auth.verifyIdToken(idToken, true);
  } catch {
    redirect("/login");
  }
}
