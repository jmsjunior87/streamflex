import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface SeriesGenreItem {
  id: string;
  name: string;
  cover: string;
  unavailable?: boolean;
}

interface SeriesGenreCarouselProps {
  title: string;
  items: SeriesGenreItem[];
  onSelect: (categoryId: string) => void;
}

export const SeriesGenreCarousel = ({ title, items, onSelect }: SeriesGenreCarouselProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    const row = scrollRef.current;
    if (!row) return;
    row.scrollBy({
      left: (direction === 'left' ? -1 : 1) * row.clientWidth * 0.75,
      behavior: 'smooth',
    });
  };

  return (
    <section className="space-y-3" aria-label={`Séries: ${title}`}>
      <h2 className="text-xl font-bold text-foreground md:text-2xl">{title}</h2>
      <div className="relative">
        <button
          type="button"
          aria-label={`Rolar ${title} para a esquerda`}
          onClick={() => scroll('left')}
          className="absolute left-1 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-lg transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <div
          ref={scrollRef}
          className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-0 py-3 md:gap-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {items.map(item => (
            <button
              key={item.id}
              type="button"
              disabled={item.unavailable}
              aria-disabled={item.unavailable}
              onClick={() => onSelect(item.id)}
              aria-label={`Abrir ${item.name}`}
              className={`group w-[calc(100vw_-_2rem)] flex-none snap-start overflow-hidden rounded-2xl bg-card text-left shadow-sm transition sm:w-[calc(50vw_-_1.5rem)] lg:w-[calc(33.333vw_-_2rem)] ${item.unavailable ? 'cursor-not-allowed opacity-75' : 'hover:-translate-y-1 hover:shadow-lg'}`}
            >
              <div className="relative overflow-hidden">
                <img
                  loading="lazy"
                  decoding="async"
                  src={item.cover}
                  alt=""
                  className="block h-auto w-full transition duration-300 group-hover:scale-105"
                  onError={event => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`;
                  }}
                />
              </div>
              <div className="p-3">
                <span className="line-clamp-2 text-sm font-semibold text-foreground md:text-base">{item.name}</span>
                {item.unavailable && (
                  <span className="mt-2 inline-flex rounded-full border border-amber-400/60 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-400/15 dark:text-amber-300">
                    {'Indispon\u00edvel no momento'}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label={`Rolar ${title} para a direita`}
          onClick={() => scroll('right')}
          className="absolute right-1 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-lg transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
