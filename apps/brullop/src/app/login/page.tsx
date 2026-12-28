"use client";
import { logger } from "@mono/utils";
import { FirebaseError } from "firebase/app";
import {
  type AuthProvider,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  OAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  type User,
} from "firebase/auth";
import React from "react";

import { Input } from "../../components/input";
import { firebaseAuth } from "../../utils/firebase";

import styles from "./login-styles.module.scss";

/** Hands the token to the server in a cookie, and reloads so the server sees it. */
const startSession = async (user: User) => {
  // Safari refuses secure cookies on http://localhost.
  const secure = globalThis.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `idToken=${await user.getIdToken()}; path=/; samesite=lax${secure}`;
  globalThis.location.assign("/");
};

const browserAuth = async () => {
  const auth = firebaseAuth();
  await auth.setPersistence(browserSessionPersistence);
  return auth;
};

const isEmailInUse = (error: unknown) =>
  error instanceof FirebaseError && error.code === "auth/email-already-in-use";

const signUpOrIn = async (email: string, password: string) => {
  const auth = await browserAuth();
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await sendEmailVerification(user);
    return user;
  } catch (error) {
    if (!isEmailInUse(error)) throw error;
    return (await signInWithEmailAndPassword(auth, email, password)).user;
  }
};

export default function Page() {
  const [message, setMessage] = React.useState("");

  const login = async (getUser: () => Promise<User>) => {
    try {
      await startSession(await getUser());
    } catch (error) {
      logger.error(error);
      const code = error instanceof FirebaseError ? ` (${error.code})` : "";
      setMessage(`Inloggen is niet gelukt, probeer het opnieuw${code}`);
    }
  };

  const loginWith = (provider: AuthProvider) =>
    login(async () => (await signInWithPopup(firebaseAuth(), provider)).user);

  const handleCustomAccountCreation = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    void login(() => signUpOrIn(data.get("email") as string, data.get("password") as string));
  };

  return (
    <main className={styles.loginWrapper}>
      <section className={styles.loginWrapper__section}>
        <h1>Login</h1>

        <p>Om de privacy te waarborgen, willen we graag dat u een account aanmaakt.</p>

        <button
          type="button"
          onClick={() => void loginWith(new GoogleAuthProvider())}
          className={styles.google_button}
        >
          login with google
        </button>

        <button
          className={styles.microsoft_button}
          type="button"
          onClick={() => void loginWith(new OAuthProvider("microsoft.com"))}
        >
          <svg aria-hidden="true" viewBox="0 0 21 21" className={styles.microsoft_button__icon}>
            <path fill="#f25022" d="M0 0h10v10H0z" />
            <path fill="#7fba00" d="M11 0h10v10H11z" />
            <path fill="#00a4ef" d="M0 11h10v10H0z" />
            <path fill="#ffb900" d="M11 11h10v10H11z" />
          </svg>
          Sign in with Microsoft
        </button>

        {message && <p>{message}</p>}

        <form onSubmit={handleCustomAccountCreation}>
          <Input type="email" required name="email" id="email-input" label="email" />

          <Input
            type="password"
            required
            name="password"
            id="password-input"
            label="password"
            title="Gebruik een sterk wachtwoord van minimaal 8 karakters"
          />

          <button type="submit" className={styles.login__button}>
            Maak een account aan of log in
          </button>
        </form>
      </section>
    </main>
  );
}
