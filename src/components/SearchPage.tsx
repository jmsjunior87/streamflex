
import { useState } from 'react';
import { Heart, Clock, Search } from 'lucide-react';
import { getAgeRatingClassName, getFallbackThumbnailUrl, updateImageContainerAspectRatio } from '@/lib/utils';
import { ImdbRating } from '@/components/ImdbRating';

interface Video {
  id: string;
  title: string;
  duration: string;
  ageRating: string;
  category: string;
  description: string;
  videoUrl: string;
  externalThumbnail: string;
  categoryId?: string;
  contentType?: 'movie' | 'episode';
}

interface SearchSeries {
  id: string;
  name: string;
  externalThumbnail: string;
  contentType?: 'series' | 'movie';
  imdbRating?: string;
}

interface SearchPageProps {
  videos: Video[];
  series: SearchSeries[];
  searchQuery: string;
  onVideoSelect: (video: Video) => void;
  onSeriesSelect: (categoryId: string) => void;
  favorites: string[];
  onToggleFavorite: (videoId: string) => void;
}

export const SearchPage = ({ 
  videos, 
  series,
  searchQuery, 
  onVideoSelect, 
  onSeriesSelect,
  favorites, 
  onToggleFavorite 
}: SearchPageProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedAge, setSelectedAge] = useState<string>('All');

  const categories = ['All', 'Cartoons', 'Educational', 'Adventure', 'Animals', 'Music Videos', 'Bedtime Stories'];
  const ageRatings = ['All', '1+', '2+', '3+', '4+'];

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredSeries = series.filter(item =>
    item.contentType !== 'movie' &&
    (!normalizedSearch || item.name.toLowerCase().includes(normalizedSearch)),
  );
  const filteredMovies = series.filter(item =>
    item.contentType === 'movie' &&
    (!normalizedSearch || item.name.toLowerCase().includes(normalizedSearch)),
  );
  const matchingSeriesIds = new Set([...filteredSeries, ...filteredMovies].map(item => item.id));
  const filteredVideos = videos.filter(video => {
    if (video.contentType === 'movie') return false;

    const matchesSearch = video.title.toLowerCase().includes(normalizedSearch) ||
                         video.description.toLowerCase().includes(normalizedSearch) ||
                         Boolean(video.categoryId && matchingSeriesIds.has(video.categoryId));
    const matchesCategory = selectedCategory === 'All' || video.category === selectedCategory;
    const matchesAge = selectedAge === 'All' || video.ageRating === selectedAge;
    
    return matchesSearch && matchesCategory && matchesAge;
  });

  return (
    <div className="pt-6 md:pt-0 px-4 md:px-8">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">
          {searchQuery ? `Search Results for "${searchQuery}"` : 'Browse All Videos'}
        </h2>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border-2 border-border bg-background text-foreground rounded-full focus:border-blue-400 focus:outline-none"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Age Rating</label>
            <select
              value={selectedAge}
              onChange={(e) => setSelectedAge(e.target.value)}
              className="px-4 py-2 border-2 border-border bg-background text-foreground rounded-full focus:border-blue-400 focus:outline-none"
            >
              {ageRatings.map(age => (
                <option key={age} value={age}>{age}</option>
              ))}
            </select>
          </div>
        </div>
        
        <p className="text-muted-foreground">
          {filteredSeries.length} series, {filteredMovies.length} movie{filteredMovies.length === 1 ? '' : 's'} and {filteredVideos.length} episodes found
        </p>
      </div>
      
      {filteredSeries.length === 0 && filteredMovies.length === 0 && filteredVideos.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-12 h-12 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-3">No videos found</h3>
          <p className="text-muted-foreground text-lg">
            Try adjusting your search or filters to find what you're looking for!
          </p>
        </div>
      ) : (
        <>
          {(filteredSeries.length > 0 || filteredMovies.length > 0) && (
            <section className="mb-10">
              <h3 className="mb-4 text-xl font-bold text-foreground">Series and Movies</h3>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5">
                {[...filteredMovies, ...filteredSeries].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className="group cursor-pointer text-left"
                    onClick={() => onSeriesSelect(item.id)}
                  >
                    <div className="relative mb-3 aspect-video overflow-hidden rounded-2xl border border-gray-200 bg-slate-950 shadow-lg transition-all group-hover:scale-105 group-hover:border-blue-400 group-hover:shadow-xl dark:border-slate-700 dark:group-hover:border-blue-500">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={item.externalThumbnail}
                        alt={item.name}
                        onLoad={(event) => updateImageContainerAspectRatio(event.currentTarget)}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          const nextSrc = getFallbackThumbnailUrl(event.currentTarget.src);
                          if (nextSrc !== event.currentTarget.src) {
                            event.currentTarget.src = nextSrc;
                          }
                        }}
                        className="absolute inset-0 h-full w-full object-contain"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <span className="absolute bottom-2 left-2 rounded-full bg-black/50 px-2 py-1 text-xs text-white">
                        {item.contentType === 'movie' ? 'Movie' : 'Series'}
                      </span>
                    </div>
                    <h4 className="line-clamp-2 text-lg font-semibold text-foreground transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {item.name}
                    </h4>
                    {item.imdbRating && (
                      <ImdbRating rating={item.imdbRating} className="mt-2" />
                    )}
                  </button>
                ))}
              </div>
            </section>
          )}

          {filteredVideos.length > 0 && (
            <section>
              <h3 className="mb-4 text-xl font-bold text-foreground">Episodes</h3>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5">
                {filteredVideos.map(video => (
                  <div
                    key={video.id}
                    className="group cursor-pointer"
                    onClick={() => onVideoSelect(video)}
                  >
                    <div className="relative mb-3 aspect-video overflow-hidden rounded-2xl border border-gray-200 bg-slate-950 shadow-lg transition-all group-hover:scale-105 group-hover:border-blue-400 group-hover:shadow-xl dark:border-slate-700 dark:group-hover:border-blue-500">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={video.externalThumbnail}
                        alt={video.title}
                        onLoad={(event) => updateImageContainerAspectRatio(event.currentTarget)}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          const nextSrc = getFallbackThumbnailUrl(event.currentTarget.src);
                          if (nextSrc !== event.currentTarget.src) {
                            event.currentTarget.src = nextSrc;
                          }
                        }}
                        className="absolute inset-0 h-full w-full object-contain"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(video.id);
                        }}
                        className={`absolute right-2 top-2 rounded-full p-2 transition-all ${
                          favorites.includes(video.id)
                            ? 'bg-pink-500 text-white'
                            : 'bg-white/20 text-white opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${favorites.includes(video.id) ? 'fill-current' : ''}`} />
                      </button>

                      <div className="absolute bottom-2 left-2 flex items-center space-x-1 text-xs text-white">
                        <Clock className="h-3 w-3" />
                        <span>{video.duration}</span>
                      </div>

                      <div className="absolute bottom-2 right-2 text-xs text-white">
                        <span className={`${getAgeRatingClassName(video.ageRating)} rounded-full px-2 py-1`}>
                          {video.ageRating}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="line-clamp-2 text-lg font-semibold text-foreground transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {video.title}
                      </h4>
                      <p className="line-clamp-1 text-sm text-muted-foreground">
                        {video.category}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
