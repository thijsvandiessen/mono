"use client";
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
  error instanceof Error && "code" in error && error.code === "auth/email-already-in-use";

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
      console.error(error);
      setMessage("Inloggen is niet gelukt, probeer het opnieuw");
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
          <object
            aria-label="Microsoft"
            type="image/svg+xml"
            data="https://s3-eu-west-1.amazonaws.com/cdn-testing.web.bas.ac.uk/scratch/bas-style-kit/ms-pictogram/ms-pictogram.svg"
            className={styles.microsoft_button__icon}
          />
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
