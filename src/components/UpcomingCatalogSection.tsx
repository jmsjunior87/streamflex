import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface UpcomingCatalogItem {
  id: string;
  title: string;
  type: string;
  cover: string;
  releaseDate?: string;
  targetId?: string;
}

interface UpcomingCatalogSectionProps {
  items: UpcomingCatalogItem[];
}

export const UpcomingCatalogSection = ({ items }: UpcomingCatalogSectionProps) => {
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
    <section className="space-y-3" aria-labelledby="upcoming-catalog-heading">
      <h2 id="upcoming-catalog-heading" className="text-xl font-bold text-foreground md:text-2xl">Em breve</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum lançamento anunciado no momento.</p>
      ) : (
        <div className="relative">
          <button
            type="button"
            aria-label="Rolar lançamentos futuros para a esquerda"
            onClick={() => scroll('left')}
            className="absolute left-1 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-lg transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <div
            ref={scrollRef}
            className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth py-3 md:gap-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {items.map(item => (
              <article
                key={item.id}
                className="w-[calc(100vw_-_2rem)] flex-none snap-start overflow-hidden rounded-2xl bg-card shadow-sm sm:w-[calc(50vw_-_1.5rem)] lg:w-[calc(33.333vw_-_2rem)]"
              >
                <div className="overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={item.cover}
                    alt={item.title}
                    className="block h-auto w-full"
                    onError={event => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`;
                    }}
                  />
                </div>
                <div className="flex items-center justify-between gap-3 p-3">
                  <h3 className="line-clamp-2 text-sm font-semibold text-foreground md:text-base">{item.title}</h3>
                  <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{item.type}</span>
                </div>
              </article>
            ))}
          </div>
          <button
            type="button"
            aria-label="Rolar lançamentos futuros para a direita"
            onClick={() => scroll('right')}
            className="absolute right-1 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-lg transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
};
