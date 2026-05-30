import SearchClient from "@/components/SearchClient";

const HomePage = () => (
  <div className="mx-auto max-w-7xl px-6 py-10 sm:py-16 space-y-10">
    <section className="text-center max-w-3xl mx-auto">
      <p className="text-xs uppercase tracking-[0.2em] text-accent/90 mb-3">
        Private · Sandboxed · TMDB-powered
      </p>
      <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">
        Discover. Watch. Stay isolated.
      </h1>
      <p className="mt-4 text-ink-300 text-base sm:text-lg">
        Search any film or series. Playback runs inside a strictly sandboxed frame —
        no third-party scripts, no pop-unders, no escape hatch.
      </p>
    </section>
    <SearchClient />
  </div>
);

export default HomePage;
