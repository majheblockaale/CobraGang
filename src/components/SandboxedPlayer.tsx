"use client";

import { useState } from "react";

interface SandboxedPlayerProps {
  src: string;
  title: string;
}

const SandboxedPlayer = ({ src, title }: SandboxedPlayerProps) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/5">
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-ink-950">
          <div className="h-6 w-6 rounded-full border-2 border-ink-500 border-t-accent animate-spin" />
        </div>
      )}
      <iframe
        key={src}
        src={src}
        title={`Player: ${title}`}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        // CRITICAL: omit allow-popups and allow-popups-to-escape-sandbox
        // so any pop-under or window.open attempt from inside the embed is blocked
        // by the browser, fully isolating the user from third-party ad networks.
        sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
        referrerPolicy="no-referrer"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
};

export default SandboxedPlayer;
