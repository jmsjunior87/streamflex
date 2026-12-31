import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface SeriesGenreItem {
  id: string;
  name: string;
  cover: string;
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
          className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-12 py-3 md:gap-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {items.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-label={`Abrir ${item.name}`}
              className="group w-[280px] flex-none snap-start overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition hover:-translate-y-1 hover:border-primary hover:shadow-lg sm:w-[340px] lg:w-[400px]"
            >
              <div className="relative aspect-video overflow-hidden bg-muted">
                <img
                  loading="lazy"
                  decoding="async"
                  src={item.cover}
                  alt=""
                  className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                  onError={event => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`;
                  }}
                />
              </div>
              <div className="p-3">
                <span className="line-clamp-2 text-sm font-semibold text-foreground md:text-base">{item.name}</span>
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
