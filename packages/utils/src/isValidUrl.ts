/*
 * Whether `url` is an absolute URL with a scheme (https:, mailto:, tel:, ...).
 * Relative paths such as `/homepage` are deliberately not valid: slugFormatter
 * uses this to tell external links apart from CMS slugs.
 */
export const isValidUrl = (url: string): boolean => {
  if (!url) return false;
  try {
    return Boolean(new URL(url));
  } catch {
    return false;
  }
};
