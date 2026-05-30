const required = (name: string, value: string | undefined): string => {
  if (!value || value.trim().length === 0) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Set it in .env.local (see .env.example).`,
    );
  }
  return value;
};

export const env = {
  get TMDB_API_KEY(): string {
    return required("TMDB_API_KEY", process.env.TMDB_API_KEY);
  },
  get EMBED_PROVIDERS(): string[] | null {
    const raw = process.env.EMBED_PROVIDERS;
    if (!raw) return null;
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  },
  get EMBED_DEFAULT(): string | null {
    return process.env.EMBED_DEFAULT?.trim() || null;
  },
} as const;
