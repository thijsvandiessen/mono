const synodicMonth = 29.530589;
const newMoon = Date.UTC(2000, 0, 6, 18, 14);
const day = 24 * 60 * 60 * 1000;

/**
 * Where the moon is in its cycle: 0 is new, 0.25 first quarter, 0.5 full and
 * 0.75 last quarter. It uses the average month, so it can be about half a day off.
 */
export const moonPhase = (date: Date): number => {
  const age = (date.getTime() - newMoon) / day / synodicMonth;
  return age - Math.floor(age);
};
