export const siteAddress = (path: string): string => {
  const origin = process.env.PROFILES_ORIGIN;

  if (!origin) {
    throw new Error(
      'PROFILES_ORIGIN is absent or empty: the public address of the site is unknown.',
    );
  }

  return `${origin.replace(/\/+$/, '')}${path}`;
};
