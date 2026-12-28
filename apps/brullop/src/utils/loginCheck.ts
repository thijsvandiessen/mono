import { logger } from "@mono/utils";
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
  } catch (error) {
    // Without this, wrong server settings look like a login that does nothing.
    logger.error("The login was refused:", error);
    redirect("/login");
  }
}
