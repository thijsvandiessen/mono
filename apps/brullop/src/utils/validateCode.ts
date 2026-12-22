import { env } from "@mono/utils";

export const programmas = [
  "a. volledige programma",
  "b. volledige programma",
  "c. familieprogramma",
  "e. kort programma",
  "d. vriendenprogramma",
] as const;

/** The programme that belongs to a guest's code. `INVITE_CODES` lists the codes in the order of `programmas`. */
export const validateCode = (code: unknown) => {
  if (typeof code !== "string" || !code) return "no code";

  const codes = env.inviteCodes()?.toLowerCase().split(",") ?? [];
  const index = codes.findIndex((item) => item.trim() === code.trim().toLowerCase());
  return programmas[index] ?? "wrong";
};

export const isInvited = (code: unknown) => !["no code", "wrong"].includes(validateCode(code));
