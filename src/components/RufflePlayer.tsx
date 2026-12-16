import { useEffect, useRef, useState } from 'react';

interface RufflePlayerElement extends HTMLElement {
  ruffle: () => RufflePlayerApi;
}

interface RufflePlayerApi {
  load: (url: string) => Promise<void>;
  config: {
    base?: string | null;
  };
}

interface RuffleInstance {
  createPlayer: () => RufflePlayerElement;
}

interface RuffleApi {
  newest?: () => RuffleInstance;
}

declare global {
  interface Window {
    RufflePlayer?: RuffleApi;
  }
}

let ruffleScriptPromise: Promise<RuffleInstance> | undefined;

const loadRuffle = (): Promise<RuffleInstance> => {
  if (window.RufflePlayer?.newest) return Promise.resolve(window.RufflePlayer.newest());
  if (ruffleScriptPromise) return ruffleScriptPromise;

  window.RufflePlayer = window.RufflePlayer ?? { newest: undefined };
  ruffleScriptPromise = new Promise<RuffleInstance>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${import.meta.env.BASE_URL}ruffle/ruffle.js`;
    script.async = true;
    script.onload = () => {
      const ruffle = window.RufflePlayer?.newest?.();
      if (ruffle) {
        resolve(ruffle);
      } else {
        ruffleScriptPromise = undefined;
        reject(new Error('O player Ruffle não foi inicializado.'));
      }
    };
    script.onerror = () => {
      ruffleScriptPromise = undefined;
      reject(new Error('Não foi possível carregar o player Ruffle.'));
    };
    document.head.appendChild(script);
  });

  return ruffleScriptPromise;
};

interface RufflePlayerProps {
  source: string;
  title: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

export const RufflePlayer = ({ source, title, onLoad, onError }: RufflePlayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const onLoadRef = useRef(onLoad);
  const onErrorRef = useRef(onError);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  onLoadRef.current = onLoad;
  onErrorRef.current = onError;

  useEffect(() => {
    let disposed = false;
    let player: RufflePlayerElement | null = null;
    setLoading(true);
    setError(null);

    loadRuffle()
      .then(ruffle => {
        if (disposed || !containerRef.current) return;

        player = ruffle.createPlayer();
        player.style.width = '100%';
        player.style.height = '100%';
        player.style.display = 'block';
        player.setAttribute('aria-label', title);
        const rufflePlayer = player.ruffle();
        rufflePlayer.config = {
          base: new URL('.', new URL(source, window.location.href)).href,
        };
        containerRef.current.appendChild(player);
        return rufflePlayer.load(source);
      })
      .then(() => {
        if (disposed) return;
        setLoading(false);
        onLoadRef.current?.();
      })
      .catch((loadError: unknown) => {
        if (disposed) return;
        const playerError = loadError instanceof Error ? loadError : new Error(String(loadError));
        setError(playerError);
        setLoading(false);
        onErrorRef.current?.(playerError);
      });

    return () => {
      disposed = true;
      player?.remove();
      containerRef.current?.replaceChildren();
    };
  }, [source, title]);

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black">
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black text-white" role="status">
          Carregando jogo Flash...
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black p-4 text-center text-white">
          <p>Não foi possível carregar este arquivo Flash.</p>
          <a className="text-amber-400 underline" href={source} target="_blank" rel="noopener noreferrer">
            Abrir arquivo original
          </a>
        </div>
      )}
    </div>
  );
};
