/** Everything you are likely to rename or tune lives here. */
export const site = {
  name: { en: "Christmas Letter", am: "የገና ደብዳቤ" },
  /** Used for local storage keys and cookies. Letters, digits and dashes. */
  slug: "christmas-letter",
} as const;

export const limits = {
  name: 40,
  message: 2000,
  /** How long a letter is kept before it is deleted. */
  expiryDays: 365,
  /** Letters one IP address may create per hour. */
  lettersPerHour: 10,
  /** Wrong or right, admin sign-in attempts one IP address may make per hour. */
  adminTriesPerHour: 10,
} as const;
