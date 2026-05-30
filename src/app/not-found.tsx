import Link from "next/link";

const NotFound = () => (
  <div className="mx-auto max-w-xl px-6 py-24 text-center space-y-4">
    <p className="text-xs uppercase tracking-[0.2em] text-accent">404</p>
    <h1 className="text-3xl font-semibold">That title isn&apos;t here.</h1>
    <p className="text-ink-300">
      The page or media id you requested couldn&apos;t be resolved.
    </p>
    <Link
      href="/"
      className="inline-block rounded-lg bg-accent hover:bg-accent-hover transition px-4 py-2 text-sm font-medium"
    >
      Back to discover
    </Link>
  </div>
);

export default NotFound;
