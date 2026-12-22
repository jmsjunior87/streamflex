interface ImdbRatingProps {
  rating: string;
  className?: string;
}

const IMDB_LOGO = 'https://drive.google.com/thumbnail?id=1jY44-bhG4ePQAq6o1KQeaAhXU9k_IEmo&sz=w400';

export const ImdbRating = ({ rating, className = '' }: ImdbRatingProps) => (
  <span
    aria-label={`IMDb: ${rating} de 10`}
    className={`inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-foreground transition hover:border-amber-500/60 hover:bg-accent ${className}`}
  >
    <img src={IMDB_LOGO} alt="IMDb" className="h-5 w-auto object-contain" />
    <span className="text-sm font-semibold tabular-nums">{rating}/10</span>
  </span>
);
