
export interface Video {
  id: string;
  title: string;
  thumbnail?: string;
  duration: string;
  ageRating: string;
  // Legacy category name (kept for compatibility)
  category: string;
  // New structured references
  categoryId?: string;
  subcategoryId?: string;
  description: string;
  videoUrl: string;
  youtubeId?: string;
  youtubePlayerLanguage?: string;
  youtubePlaylistId?: string;
  youtubePlaylistIndex?: number;
  vimeoId?: string;
  externalThumbnail: string;
  contentType?: 'movie' | 'episode';
  realChannelCountry?: string;
  realChannelVariants?: Array<{
    country: string;
    videoUrl: string;
  }>;
}
