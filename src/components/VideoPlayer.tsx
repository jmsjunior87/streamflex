import React, { useCallback, useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Play, Pause, Volume, VolumeOff, Maximize, ArrowLeft, Heart, X, ListVideo } from 'lucide-react';
import { RufflePlayer } from '@/components/RufflePlayer';

interface YouTubePlayerInstance {
  destroy: () => void;
  loadVideoById: (videoId: string) => void;
  loadPlaylist: (playlist: string | { list: string; listType?: string; index?: number }, index?: number, startSeconds?: number) => void;
  pauseVideo: () => void;
  playVideo: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  getIframe: () => HTMLIFrameElement;
}

interface YouTubeApi {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      playerVars: Record<string, number | string>;
      events: {
        onReady: (event: { target: YouTubePlayerInstance }) => void;
        onStateChange: (event: { data: number; target: YouTubePlayerInstance }) => void;
        onError: (event: { data: number }) => void;
      };
    },
  ) => YouTubePlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

interface VimeoPlayerInstance {
  destroy: () => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  setCurrentTime: (seconds: number) => Promise<number>;
  getCurrentTime: () => Promise<number>;
  getDuration: () => Promise<number>;
  setMuted: (muted: boolean) => Promise<void>;
  on: (event: string, callback: (data?: any) => void) => void;
}

interface VimeoApi {
  Player: new (
    iframe: HTMLIFrameElement,
    options?: Record<string, string | number | boolean>,
  ) => VimeoPlayerInstance;
}

interface PinterestUtils {
  build: () => void;
}

interface VideoSeason {
  id: string;
  name: string;
  episodes: Video[];
}

interface TvChannel {
  id: string;
  name: string;
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    Vimeo?: VimeoApi;
    onYouTubeIframeAPIReady?: () => void;
    PinUtils?: PinterestUtils;
  }
}

let youtubeApiPromise: Promise<YouTubeApi> | undefined;
let vimeoApiPromise: Promise<VimeoApi> | undefined;
let pinterestWidgetsPromise: Promise<void> | undefined;

const loadYouTubeIframeApi = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise<YouTubeApi>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('A API de reprodução do YouTube não foi inicializada.'));
      }
      previousCallback?.();
    };

    let script = document.querySelector<HTMLScriptElement>('script[src="https://www.youtube.com/iframe_api"]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(script);
    }

    script.addEventListener('error', () => {
      youtubeApiPromise = undefined;
      reject(new Error('Não foi possível carregar a API de reprodução do YouTube.'));
    }, { once: true });
  });

  return youtubeApiPromise;
};

export const preloadYouTubeIframeApi = () => loadYouTubeIframeApi();

const loadVimeoPlayerApi = () => {
  if (window.Vimeo?.Player) return Promise.resolve(window.Vimeo);
  if (vimeoApiPromise) return vimeoApiPromise;

  vimeoApiPromise = new Promise<VimeoApi>((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>('script[src="https://player.vimeo.com/api/player.js"]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://player.vimeo.com/api/player.js';
      script.async = true;
    }

    script.addEventListener('load', () => {
      if (window.Vimeo?.Player) resolve(window.Vimeo);
      else {
        vimeoApiPromise = undefined;
        reject(new Error('A API de reprodução do Vimeo não foi inicializada.'));
      }
    }, { once: true });
    script.addEventListener('error', () => {
      vimeoApiPromise = undefined;
      reject(new Error('Não foi possível carregar a API de reprodução do Vimeo.'));
    }, { once: true });

    if (!script.isConnected) document.head.appendChild(script);
  });

  return vimeoApiPromise;
};

const loadPinterestWidgets = () => {
  if (window.PinUtils?.build) return Promise.resolve();
  if (pinterestWidgetsPromise) return pinterestWidgetsPromise;

  pinterestWidgetsPromise = new Promise<void>((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>('script[src="https://assets.pinterest.com/js/pinit.js"]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://assets.pinterest.com/js/pinit.js';
      script.async = true;
      script.defer = true;
    }

    script.addEventListener('load', () => {
      if (window.PinUtils?.build) {
        resolve();
      } else {
        pinterestWidgetsPromise = undefined;
        reject(new Error('O widget do Pinterest não foi inicializado.'));
      }
    }, { once: true });

    script.addEventListener('error', () => {
      pinterestWidgetsPromise = undefined;
      reject(new Error('Não foi possível carregar o widget do Pinterest.'));
    }, { once: true });

    if (!script.isConnected) {
      document.head.appendChild(script);
    }
  });

  return pinterestWidgetsPromise;
};

interface Video {
  id: string;
  title: string;
  duration: string;
  ageRating: string;
  category: string;
  description: string;
  videoUrl: string;
  youtubePlaylistId?: string;
  youtubePlaylistIndex?: number;
  youtubeId?: string;
  youtubePlayerLanguage?: string;
  externalThumbnail: string;
  extractionCode?: string;
  realChannelCountry?: string;
  realChannelVariants?: Array<{ country: string; videoUrl: string }>;
}

interface VideoPlayerProps {
  video: Video;
  onClose: (positionSeconds?: number, durationSeconds?: number) => void;
  resumeTime?: number;
  relatedVideos: Video[];
  onVideoSelect: (video: Video) => void;
  recommendedSeries?: Array<{
    name: string;
    video: Video;
    trailerVideo?: Video;
  }>;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  hasNextEpisode?: boolean;
  nextEpisode?: Video;
  onEnded?: () => void;
  isTvMode?: boolean;
  forceMuted?: boolean;
  tvSchedule?: Video[];
  tvCurrentVideoId?: string;
  tvChannels?: TvChannel[];
  tvCurrentChannelId?: string;
  onTvChannelSelect?: (
    channelId: string,
    currentPositionSeconds?: number,
    currentDurationSeconds?: number,
    currentChannelId?: string,
  ) => void;
  seriesSeasons?: VideoSeason[];
  isPipMode?: boolean;
  onPipExpand?: () => void;
  onPipClose?: () => void;
  onPositionChange?: (positionSeconds: number, durationSeconds: number) => void;
  isTvForeground?: boolean;
  realChannelOptions?: Video[];
  onRealChannelSelect?: (video: Video) => void;
  onRealChannelVariantSelect?: (country: string, videoUrl: string) => void;
}

const getYouTubeId = (url?: string) => {
  if (!url) return null;
  const patterns = [
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/, 
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/, 
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/, 
    /(?:youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
};

const getDurationInSeconds = (duration: string) => {
  if (!duration || duration.includes('--')) return 0;
  const parts = duration.split(':').map(part => Number.parseFloat(part));
  if (parts.some(part => !Number.isFinite(part) || part < 0)) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
};

const getVimeoId = (url?: string) => {
  if (!url) return null;
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();
    if (hostname !== 'vimeo.com' && hostname !== 'www.vimeo.com' && hostname !== 'player.vimeo.com') return null;
    const match = parsedUrl.pathname.match(/(?:^|\/)(?:video\/)?(\d+)(?:\/|$)/g)?.at(-1)?.match(/(\d+)/);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
};

const getInternetArchiveEmbedUrl = (url?: string) => {
  if (!url) return null;

  try {
    const parsedUrl = new URL(url);
    if (!['archive.org', 'www.archive.org'].includes(parsedUrl.hostname.toLowerCase())) {
      return null;
    }

    const itemMatch = parsedUrl.pathname.match(/^\/(?:details|embed)\/([^/]+)\/?$/);
    if (!itemMatch) return null;

    parsedUrl.protocol = 'https:';
    parsedUrl.pathname = `/embed/${itemMatch[1]}`;
    return parsedUrl.toString();
  } catch {
    return null;
  }
};

const getGoogleDriveEmbedUrl = (url?: string) => {
  if (!url) return null;

  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.hostname.toLowerCase() !== 'drive.google.com') return null;

    const fileId = parsedUrl.pathname.match(/^\/file\/d\/([^/]+)/)?.[1] ??
      parsedUrl.searchParams.get('id');
    if (!fileId) return null;

    return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
  } catch {
    return null;
  }
};

const isPinterestUrl = (url?: string) => {
  if (!url) return false;

  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();
    return parsedUrl.protocol === 'https:' &&
      (hostname === 'pin.it' || hostname === 'pinterest.com' || hostname.endsWith('.pinterest.com'));
  } catch {
    return false;
  }
};

const getInternetArchiveFileUrl = (url?: string) => {
  if (!url) return null;

  try {
    const parsedUrl = new URL(url);
    if (!['archive.org', 'www.archive.org'].includes(parsedUrl.hostname.toLowerCase())) {
      return null;
    }

    const fileMatch = parsedUrl.pathname.match(
      /^\/details\/([^/]+)\/(.+\.(?:mp4|webm|mov|m4v|ogv))$/i,
    );
    if (!fileMatch) return null;

    parsedUrl.protocol = 'https:';
    parsedUrl.pathname = `/download/${fileMatch[1]}/${fileMatch[2]}`;
    return parsedUrl.toString();
  } catch {
    return null;
  }
};

const getCatboxVideoUrl = (url?: string) => {
  if (!url) return null;

  try {
    const parsedUrl = new URL(url);
    if (
      parsedUrl.hostname.toLowerCase() !== 'files.catbox.moe' ||
      parsedUrl.pathname === '/'
    ) {
      return null;
    }

    parsedUrl.protocol = 'https:';
    return parsedUrl.toString();
  } catch {
    return null;
  }
};

const getLainVideoUrl = (url?: string) => {
  if (!url) return null;

  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();
    if (hostname !== 'lain.la' && !hostname.endsWith('.lain.la')) return null;

    parsedUrl.protocol = 'https:';
    return parsedUrl.toString();
  } catch {
    return null;
  }
};

const isLainEmbedUrl = (url?: string) => {
  const lainUrl = getLainVideoUrl(url);
  if (!lainUrl) return false;

  try {
    const pathname = new URL(lainUrl).pathname;
    return !/\.(?:mp4|webm|mov|m4v|ogv|m3u8)$/i.test(pathname);
  } catch {
    return false;
  }
};

const getVideoMimeType = (url: string) => {
  const extension = url.split(/[?#]/, 1)[0].split('.').pop()?.toLowerCase();
  if (extension === 'm3u8') return 'application/vnd.apple.mpegurl';
  if (extension === 'mkv') return 'video/x-matroska';
  if (extension === 'webm') return 'video/webm';
  if (extension === 'ogv') return 'video/ogg';
  return 'video/mp4';
};

const isFlashUrl = (url?: string) => {
  if (!url) return false;
  try {
    return new URL(url).pathname.toLowerCase().endsWith('.swf');
  } catch {
    return /\.swf(?:[?#]|$)/i.test(url);
  }
};

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  video,
  onClose,
  resumeTime = 0,
  relatedVideos,
  onVideoSelect,
  recommendedSeries,
  isFavorite,
  onToggleFavorite,
  hasNextEpisode = false,
  nextEpisode,
  onEnded,
  isTvMode = false,
  forceMuted = false,
  tvSchedule = [],
  tvCurrentVideoId,
  tvChannels = [],
  tvCurrentChannelId,
  onTvChannelSelect,
  seriesSeasons = [],
  isPipMode = false,
  onPipExpand,
  onPipClose,
  onPositionChange,
  isTvForeground = false,
  realChannelOptions = [],
  onRealChannelSelect,
  onRealChannelVariantSelect,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const youtubePlayerRef = useRef<YouTubePlayerInstance | null>(null);
  const vimeoPlayerRef = useRef<VimeoPlayerInstance | null>(null);
  const youtubeContainerRef = useRef<HTMLDivElement | null>(null);
  const vimeoContainerRef = useRef<HTMLDivElement | null>(null);
  const pinterestEmbedRef = useRef<HTMLAnchorElement | null>(null);
  const activeYoutubeIdRef = useRef<string | null>(null);
  const currentYoutubeIdRef = useRef<string | null>(null);
  const onEndedRef = useRef(onEnded);
  const hasNextEpisodeRef = useRef(hasNextEpisode);
  const recommendedSeriesRef = useRef(recommendedSeries);
  const nextEpisodeCancelledRef = useRef(false);
  const youtubeProgressIntervalRef = useRef<number | null>(null);
  const ageRatingTimeoutRef = useRef<number | null>(null);
  const ageRatingShownForVideoRef = useRef(false);
  const controlsTimeoutRef = useRef<number | null>(null);
  const videoEndedRef = useRef(false);
  const prefetchedTvVideoRef = useRef<HTMLVideoElement | null>(null);
  const prefetchedTvUrlRef = useRef<string | null>(null);
  const playbackPositionRef = useRef(resumeTime);
  const playbackDurationRef = useRef(0);
  const wasTvForegroundRef = useRef(isTvForeground);
  const resumeTimeRef = useRef(resumeTime);
  resumeTimeRef.current = resumeTime;

  // Mantemos a referência de objeto de URL apenas para vídeos locais, se necessário.
  const hlsRef = useRef<any>(null);
  const objectUrlRef = useRef<string | null>(null);

  const youtubeId = video.youtubeId || getYouTubeId(video.videoUrl);
  const vimeoId = getVimeoId(video.videoUrl);
  const internetArchiveEmbedUrl = getInternetArchiveEmbedUrl(video.videoUrl);
  const googleDriveEmbedUrl = getGoogleDriveEmbedUrl(video.videoUrl);
  const isFreeTvStudioVideo = /(^|\.)freetv\.studio$/i.test(new URL(video.videoUrl).hostname);
  const internetArchiveFileUrl = getInternetArchiveFileUrl(video.videoUrl);
  const catboxVideoUrl = getCatboxVideoUrl(video.videoUrl);
  const lainUrl = getLainVideoUrl(video.videoUrl);
  const isFlashVideo = isFlashUrl(video.videoUrl);
  const isLainEmbed = !youtubeId && !isPinterestUrl(video.videoUrl) && isLainEmbedUrl(video.videoUrl);
  const isPinterestVideo = !youtubeId && isPinterestUrl(video.videoUrl);
  const playbackUrl = internetArchiveFileUrl ?? catboxVideoUrl ?? lainUrl ?? video.videoUrl;
  currentYoutubeIdRef.current = youtubeId;
  onEndedRef.current = onEnded;
  hasNextEpisodeRef.current = hasNextEpisode;
  recommendedSeriesRef.current = recommendedSeries;
  const isYouTubeVideo = Boolean(youtubeId || video.youtubePlaylistId);
  const isVimeoVideo = Boolean(vimeoId);
  const isRealLiveChannel = Boolean(video.realChannelCountry);
  const isSeekDisabled = isTvMode || isRealLiveChannel;
  const isInternetArchiveVideo = !isYouTubeVideo && !isPinterestVideo && Boolean(internetArchiveEmbedUrl);
  const isGoogleDriveVideo = !isYouTubeVideo && !isPinterestVideo && Boolean(googleDriveEmbedUrl);
  const tvCurrentScheduleIndex = tvSchedule.findIndex(scheduledVideo => scheduledVideo.id === tvCurrentVideoId);
  const nextScheduledVideo = tvCurrentScheduleIndex >= 0 ? tvSchedule[tvCurrentScheduleIndex + 1] : undefined;
  const nextVideoToLoad = isTvMode ? nextScheduledVideo : nextEpisode;
  const needsLainNoReferrer = Boolean(lainUrl) ||
    (!isYouTubeVideo && Boolean(getLainVideoUrl(nextVideoToLoad?.videoUrl)));

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(() => getDurationInSeconds(video.duration));
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const [isFullscreen, setIsFullscreen] = useState(false);
  // força o layout a preencher a viewport do navegador ao abrir
  const [fillViewport, setFillViewport] = useState(true);
  const effectiveFillViewport = fillViewport && !isPipMode;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [manualRetryKey, setManualRetryKey] = useState(0);
  const [nextEpisodeCountdown, setNextEpisodeCountdown] = useState<number | null>(null);
  const [showAgeRating, setShowAgeRating] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSeriesRecommendation, setShowSeriesRecommendation] = useState(false);
  const [showTvSchedule, setShowTvSchedule] = useState(false);
  const [showRealChannelMenu, setShowRealChannelMenu] = useState<'countries' | 'channels' | null>(null);
  const [showEpisodePicker, setShowEpisodePicker] = useState(false);
  const [episodePickerSeasonId, setEpisodePickerSeasonId] = useState<string | null>(video.subcategoryId ?? null);
  const forceMutedRef = useRef(forceMuted);
  const internalMutedRef = useRef(isMuted);
  forceMutedRef.current = forceMuted;
  internalMutedRef.current = isMuted;

  const handleManualRetry = useCallback(() => {
    setError(null);
    setLoading(true);
    setIsPlaying(false);
    setManualRetryKey(key => key + 1);
  }, []);

  useEffect(() => {
    const shouldMute = forceMuted || isMuted;
    if (videoRef.current) videoRef.current.muted = shouldMute;
    if (youtubePlayerRef.current) {
      if (shouldMute) youtubePlayerRef.current.mute();
      else youtubePlayerRef.current.unMute();
    }
    if (vimeoPlayerRef.current) {
      vimeoPlayerRef.current.setMuted(shouldMute).catch(() => undefined);
    }
  }, [forceMuted, isMuted]);

  useEffect(() => {
    setEpisodePickerSeasonId(video.subcategoryId ?? null);
    setDuration(getDurationInSeconds(video.duration));
  }, [video.id, video.subcategoryId, video.duration]);

  const selectedEpisodeSeason = seriesSeasons.find(season => season.id === episodePickerSeasonId)
    ?? seriesSeasons.find(season => season.id === video.subcategoryId)
    ?? seriesSeasons[0];

  const scheduleControlsHide = useCallback(() => {
    if (controlsTimeoutRef.current !== null) {
      window.clearTimeout(controlsTimeoutRef.current);
    }
    if (videoEndedRef.current) return;

    controlsTimeoutRef.current = window.setTimeout(() => {
      setShowControls(false);
      controlsTimeoutRef.current = null;
    }, 7000);
  }, []);

  const revealControls = useCallback(() => {
    setShowControls(true);
    scheduleControlsHide();
  }, [scheduleControlsHide]);

  const showAgeRatingOnStart = useCallback(() => {
    if (ageRatingShownForVideoRef.current) return;

    ageRatingShownForVideoRef.current = true;
    setShowAgeRating(true);
    ageRatingTimeoutRef.current = window.setTimeout(() => {
      setShowAgeRating(false);
      ageRatingTimeoutRef.current = null;
    }, 5000);
  }, []);

  const clearNextEpisodeCountdown = useCallback(() => {
    setNextEpisodeCountdown(null);
  }, []);

  const updateNextEpisodeCountdown = useCallback((remainingSeconds: number) => {
    if (
      !hasNextEpisodeRef.current ||
      nextEpisodeCancelledRef.current ||
      !Number.isFinite(remainingSeconds) ||
      remainingSeconds > 10
    ) {
      setNextEpisodeCountdown(null);
      return;
    }

    setNextEpisodeCountdown(Math.max(0, Math.ceil(remainingSeconds)));
  }, []);

  const cancelNextEpisode = useCallback(() => {
    nextEpisodeCancelledRef.current = true;
    clearNextEpisodeCountdown();
  }, [clearNextEpisodeCountdown]);

  const handleEpisodeEnded = useCallback(() => {
    videoEndedRef.current = true;
    setShowControls(true);
    if (controlsTimeoutRef.current !== null) {
      window.clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = null;
    }

    const shouldAdvance = hasNextEpisodeRef.current && !nextEpisodeCancelledRef.current;
    nextEpisodeCancelledRef.current = true;
    clearNextEpisodeCountdown();
    if (shouldAdvance) {
      onEndedRef.current?.();
    } else if (recommendedSeriesRef.current?.length) {
      setShowSeriesRecommendation(true);
    }
  }, [clearNextEpisodeCountdown]);

  const playNextEpisode = useCallback(() => {
    if (!hasNextEpisodeRef.current || nextEpisodeCancelledRef.current) return;
    nextEpisodeCancelledRef.current = true;
    clearNextEpisodeCountdown();
    onEndedRef.current?.();
  }, [clearNextEpisodeCountdown]);

  useEffect(() => {
    videoEndedRef.current = false;
    setShowControls(true);
    scheduleControlsHide();

    return () => {
      if (controlsTimeoutRef.current !== null) {
        window.clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = null;
      }
    };
  }, [scheduleControlsHide, video.id]);

  useEffect(() => {
    nextEpisodeCancelledRef.current = false;
    clearNextEpisodeCountdown();
    setShowSeriesRecommendation(false);
    ageRatingShownForVideoRef.current = false;
    setShowAgeRating(false);
    if (ageRatingTimeoutRef.current !== null) {
      window.clearTimeout(ageRatingTimeoutRef.current);
      ageRatingTimeoutRef.current = null;
    }

    return () => {
      if (ageRatingTimeoutRef.current !== null) {
        window.clearTimeout(ageRatingTimeoutRef.current);
        ageRatingTimeoutRef.current = null;
      }
    };
  }, [video.id, clearNextEpisodeCountdown]);

  useEffect(() => {
    if (!isYouTubeVideo || !youtubeContainerRef.current) return;

    let disposed = false;
    let resumeSeekTimer: number | null = null;
    let resumeSeekAttempts = 0;
    let resumeSeekPending = false;
    let resumeSeekConfirmed = resumeTime <= 0;
    const requestResumeSeek = (player: YouTubePlayerInstance) => {
      if (resumeSeekConfirmed || resumeSeekPending || resumeTime <= 0) return;
      try {
        if (player.getCurrentTime() >= resumeTime - 2) {
          resumeSeekConfirmed = true;
          return;
        }
        if (resumeSeekAttempts >= 6) return;
        resumeSeekAttempts += 1;
        resumeSeekPending = true;
        player.seekTo(resumeTime, true);
        resumeSeekTimer = window.setTimeout(() => {
          resumeSeekPending = false;
          requestResumeSeek(player);
        }, 750);
      } catch {
        resumeSeekPending = false;
      }
    };
    setError(null);
    setLoading(true);

    loadYouTubeIframeApi()
      .then(api => {
        if (disposed || !youtubeContainerRef.current) return;

        const playerElement = document.createElement('div');
        youtubeContainerRef.current.appendChild(playerElement);
        youtubePlayerRef.current = new api.Player(playerElement, {
          videoId: currentYoutubeIdRef.current ?? youtubeId ?? '',
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            mute: forceMuted || isMuted ? 1 : 0,
            enablejsapi: 1,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
            ...(video.youtubePlayerLanguage ? { hl: video.youtubePlayerLanguage } : {}),
            ...(video.youtubePlaylistId ? {
              listType: 'playlist',
              list: video.youtubePlaylistId,
              index: video.youtubePlaylistIndex ?? 0,
            } : {}),
          },
          events: {
            onReady: event => {
              const iframe = event.target.getIframe();
              iframe.title = video.title;
              if (forceMutedRef.current || internalMutedRef.current) {
                event.target.mute();
              } else {
                event.target.unMute();
              }
              event.target.setVolume(Math.round(volumeRef.current * 100));
              setCurrentTime(Math.floor(event.target.getCurrentTime()));
              const playerDuration = event.target.getDuration();
              if (playerDuration > 0) setDuration(playerDuration);
              Object.assign(iframe.style, {
                position: 'absolute',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%',
                border: '0',
              });
              if (video.youtubePlaylistId) {
                event.target.loadPlaylist({
                  list: video.youtubePlaylistId,
                  listType: 'playlist',
                  index: video.youtubePlaylistIndex ?? 0,
                });
              }
              if (isTvMode) event.target.playVideo();
              setLoading(false);
            },
            onStateChange: event => {
              if (event.data === api.PlayerState.ENDED) {
                setIsPlaying(false);
                if (youtubeProgressIntervalRef.current !== null) {
                  window.clearInterval(youtubeProgressIntervalRef.current);
                  youtubeProgressIntervalRef.current = null;
                }
                handleEpisodeEnded();
              } else if (event.data === api.PlayerState.PLAYING) {
                const position = event.target.getCurrentTime();
                const duration = event.target.getDuration();
                playbackPositionRef.current = position;
                playbackDurationRef.current = duration;
                setCurrentTime(Math.floor(position));
                if (duration > 0) setDuration(duration);
                requestResumeSeek(event.target);
                setIsPlaying(true);
                revealControls();
                setLoading(false);
                showAgeRatingOnStart();
                if (youtubeProgressIntervalRef.current !== null) {
                  window.clearInterval(youtubeProgressIntervalRef.current);
                }
                youtubeProgressIntervalRef.current = window.setInterval(() => {
                  const player = youtubePlayerRef.current;
                  if (!player) return;
                  const position = player.getCurrentTime();
                  const duration = player.getDuration();
                  playbackPositionRef.current = position;
                  playbackDurationRef.current = duration;
                  setCurrentTime(Math.floor(position));
                  if (duration > 0) setDuration(duration);
                  updateNextEpisodeCountdown(duration - position);
                  onPositionChange?.(position, duration);
                }, 250);
              } else if (event.data === api.PlayerState.PAUSED) {
                setIsPlaying(false);
                if (youtubeProgressIntervalRef.current !== null) {
                  window.clearInterval(youtubeProgressIntervalRef.current);
                  youtubeProgressIntervalRef.current = null;
                }
              }
            },
            onError: event => {
              console.error(`Erro do player do YouTube: código ${event.data}.`);
              setError(`O YouTube não conseguiu carregar este vídeo (código ${event.data}).`);
              setLoading(false);
            },
          },
        });
        activeYoutubeIdRef.current = currentYoutubeIdRef.current;
      })
      .catch(loadError => {
        if (disposed) return;
        console.error('Falha ao inicializar o player do YouTube:', loadError);
        setError('Não foi possível inicializar a reprodução do YouTube.');
        setLoading(false);
      });

    return () => {
      disposed = true;
      if (resumeSeekTimer !== null) {
        window.clearTimeout(resumeSeekTimer);
        resumeSeekTimer = null;
      }
      if (youtubeProgressIntervalRef.current !== null) {
        window.clearInterval(youtubeProgressIntervalRef.current);
        youtubeProgressIntervalRef.current = null;
      }
      youtubePlayerRef.current?.destroy();
      youtubePlayerRef.current = null;
      activeYoutubeIdRef.current = null;
      youtubeContainerRef.current?.replaceChildren();
    };
  }, [handleEpisodeEnded, isTvMode, isYouTubeVideo, manualRetryKey, revealControls, showAgeRatingOnStart, updateNextEpisodeCountdown, video.youtubePlaylistId, video.youtubePlaylistIndex]);

  useEffect(() => {
    if (!isYouTubeVideo || !youtubeId || !youtubePlayerRef.current || activeYoutubeIdRef.current === youtubeId) return;

    setError(null);
    setLoading(false);
    youtubePlayerRef.current.getIframe().title = video.title;
    youtubePlayerRef.current.loadVideoById(youtubeId);
    activeYoutubeIdRef.current = youtubeId;
  }, [isYouTubeVideo, video.title, youtubeId]);

  useEffect(() => {
    const becameTvForeground = isTvForeground && !wasTvForegroundRef.current;
    wasTvForegroundRef.current = isTvForeground;
    if (!isTvMode || !becameTvForeground) return;

    const player = youtubePlayerRef.current;
    if (!player) return;

    try {
      const resumeAt = resumeTimeRef.current;
      if (resumeAt > 0 && player.getCurrentTime() < resumeAt - 2) {
        player.seekTo(resumeAt, true);
      }
      player.playVideo();
    } catch (playError) {
      console.error('Falha ao retomar o canal do YouTube:', playError);
    }
  }, [isTvForeground, isTvMode]);

  useEffect(() => {
    if (!isVimeoVideo || !vimeoId || !vimeoContainerRef.current) return;

    let disposed = false;
    setError(null);
    setLoading(true);

    loadVimeoPlayerApi()
      .then(api => {
        if (disposed || !vimeoContainerRef.current) return;

        const originalUrl = new URL(video.videoUrl);
        const embedUrl = new URL(`https://player.vimeo.com/video/${vimeoId}`);
        const privateHash = originalUrl.searchParams.get('h');
        if (privateHash) embedUrl.searchParams.set('h', privateHash);
        embedUrl.searchParams.set('autoplay', '1');
        if (forceMutedRef.current || internalMutedRef.current) embedUrl.searchParams.set('muted', '1');
        embedUrl.searchParams.set('controls', isSeekDisabled ? '0' : '1');
        embedUrl.searchParams.set('title', '0');
        embedUrl.searchParams.set('byline', '0');
        embedUrl.searchParams.set('portrait', '0');
        embedUrl.searchParams.set('playsinline', '1');
        embedUrl.searchParams.set('api', '1');

        const iframe = document.createElement('iframe');
        iframe.src = embedUrl.toString();
        iframe.title = video.title;
        iframe.allow = 'autoplay; fullscreen; picture-in-picture';
        iframe.allowFullscreen = true;
        Object.assign(iframe.style, {
          position: 'absolute',
          inset: '0',
          width: '100%',
          height: '100%',
          border: '0',
        });
        vimeoContainerRef.current.appendChild(iframe);

        const player = new api.Player(iframe, {
          autoplay: true,
          muted: forceMutedRef.current || internalMutedRef.current,
          controls: false,
          playsinline: true,
        });
        vimeoPlayerRef.current = player;

        player.on('loaded', async () => {
          setLoading(false);
          try {
            const videoDuration = await player.getDuration();
            setDuration(videoDuration);
            playbackDurationRef.current = videoDuration;
            await player.setMuted(forceMutedRef.current || internalMutedRef.current);
            if (resumeTime > 0) {
              await player.setCurrentTime(resumeTime);
              playbackPositionRef.current = resumeTime;
            }
            await player.play();
          } catch {
            // Vimeo pode bloquear o autoplay; os controles do iframe continuam disponíveis.
          }
        });
        player.on('timeupdate', (data: { seconds?: number; duration?: number }) => {
          const seconds = data.seconds ?? 0;
          const videoDuration = data.duration ?? 0;
          playbackPositionRef.current = seconds;
          playbackDurationRef.current = videoDuration;
          setCurrentTime(seconds);
          if (videoDuration > 0) setDuration(videoDuration);
          updateNextEpisodeCountdown(videoDuration - seconds);
          onPositionChange?.(seconds, videoDuration);
        });
        player.on('play', () => {
          setIsPlaying(true);
          setLoading(false);
          revealControls();
          showAgeRatingOnStart();
        });
        player.on('pause', () => setIsPlaying(false));
        player.on('bufferstart', () => setLoading(true));
        player.on('bufferend', () => setLoading(false));
        player.on('ended', () => {
          setIsPlaying(false);
          handleEpisodeEnded();
        });
        player.on('error', (playerError: { message?: string }) => {
          console.error('Erro no player do Vimeo:', playerError);
          setError('O Vimeo não conseguiu carregar este vídeo.');
          setLoading(false);
        });
      })
      .catch(loadError => {
        if (disposed) return;
        console.error('Falha ao inicializar o player do Vimeo:', loadError);
        setError('Não foi possível inicializar a reprodução do Vimeo.');
        setLoading(false);
      });

    return () => {
      disposed = true;
      vimeoPlayerRef.current?.destroy().catch(() => undefined);
      vimeoPlayerRef.current = null;
      vimeoContainerRef.current?.replaceChildren();
    };
  }, [handleEpisodeEnded, isTvMode, isVimeoVideo, manualRetryKey, revealControls, showAgeRatingOnStart, updateNextEpisodeCountdown, video.id, video.title, video.videoUrl, vimeoId]);

  // Eventos nativos do vídeo
  useEffect(() => {
    if (isYouTubeVideo || isVimeoVideo || isPinterestVideo || isInternetArchiveVideo || isGoogleDriveVideo || isFreeTvStudioVideo || isLainEmbed || isFlashVideo) {
      return;
    }

    const el = videoRef.current;
    if (!el) return;

    let stallRecoveryTimeout: number | null = null;
    let recoveredThisStall = false;
    let resumeAfterRecovery: (() => void) | null = null;
    const onLoadedData = () => {
      if (resumeTime > 0 && el.currentTime < 0.5) {
        const resumeAt = Number.isFinite(el.duration)
          ? Math.min(resumeTime, Math.max(0, el.duration - 0.5))
          : resumeTime;
        el.currentTime = resumeAt;
        setCurrentTime(resumeAt);
      }
      setDuration(Number.isFinite(el.duration) ? el.duration : 0);
      playbackDurationRef.current = Number.isFinite(el.duration) ? el.duration : 0;
      playbackPositionRef.current = el.currentTime;
      setLoading(false);
    };
    const onWaiting = () => {
      setLoading(true);
      if (!isTvMode || el.currentTime <= 0 || stallRecoveryTimeout !== null || recoveredThisStall) return;

      // Se a origem parar de enviar dados no meio do episódio, reconecte uma
      // vez no ponto atual em vez de reiniciar a reprodução do começo.
      stallRecoveryTimeout = window.setTimeout(() => {
        stallRecoveryTimeout = null;
        if (el.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA || el.paused) return;

        recoveredThisStall = true;
        const resumeAt = el.currentTime;
        resumeAfterRecovery = () => {
          if (Number.isFinite(el.duration)) {
            el.currentTime = Math.min(resumeAt, Math.max(0, el.duration - 0.5));
          } else {
            el.currentTime = resumeAt;
          }
          resumeAfterRecovery = null;
          el.play().catch(() => undefined);
        };
        el.addEventListener('loadedmetadata', resumeAfterRecovery, { once: true });
        const sourceElement = el.querySelector('source');
        if (sourceElement) sourceElement.src = playbackUrl;
        el.load();
      }, 3000);
    };
    const onPlaying = () => {
      setLoading(false);
      if (stallRecoveryTimeout !== null) {
        window.clearTimeout(stallRecoveryTimeout);
        stallRecoveryTimeout = null;
      }
      recoveredThisStall = false;
    };
    const onTimeUpdate = () => {
      playbackPositionRef.current = el.currentTime;
      playbackDurationRef.current = Number.isFinite(el.duration) ? el.duration : 0;
      setCurrentTime(el.currentTime);
      updateNextEpisodeCountdown(el.duration - el.currentTime);
      onPositionChange?.(el.currentTime, Number.isFinite(el.duration) ? el.duration : 0);
    };
    const onPlay = () => {
      setIsPlaying(true);
      revealControls();
      showAgeRatingOnStart();
    };
    const onPause = () => setIsPlaying(false);
    const onEndedEvent = isRealLiveChannel
      ? () => {
          setLoading(true);
          if (hlsRef.current) {
            hlsRef.current.startLoad(-1);
          } else {
            el.load();
          }
          el.play().then(() => setIsPlaying(true)).catch(() => undefined);
        }
      : handleEpisodeEnded;
    const onError = () => {
      console.error('Erro de mídia nativo. Verifique o src e o formato.');
      setError('Não foi possível reproduzir o vídeo. Formato ou URL inválida.');
      setLoading(false);
    };

    el.addEventListener('loadeddata', onLoadedData);
    el.addEventListener('waiting', onWaiting);
    el.addEventListener('playing', onPlaying);
    el.addEventListener('timeupdate', onTimeUpdate);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEndedEvent);
    el.addEventListener('error', onError);

    return () => {
      if (stallRecoveryTimeout !== null) window.clearTimeout(stallRecoveryTimeout);
      if (resumeAfterRecovery) el.removeEventListener('loadedmetadata', resumeAfterRecovery);
      el.removeEventListener('loadeddata', onLoadedData);
      el.removeEventListener('waiting', onWaiting);
      el.removeEventListener('playing', onPlaying);
      el.removeEventListener('timeupdate', onTimeUpdate);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEndedEvent);
      el.removeEventListener('error', onError);
    };
  }, [handleEpisodeEnded, isFlashVideo, isFreeTvStudioVideo, isGoogleDriveVideo, isInternetArchiveVideo, isLainEmbed, isPinterestVideo, isRealLiveChannel, isYouTubeVideo, isVimeoVideo, isTvMode, manualRetryKey, playbackUrl, revealControls, showAgeRatingOnStart, updateNextEpisodeCountdown, video]);

  // Pomf rejeita solicitações vindas do endereço local do player. O vídeo
  // direto não aceita uma política de referência própria, então aplicamos a
  // política ao documento enquanto um link Pomf está ativo ou sendo preparado.
  useEffect(() => {
    if (!needsLainNoReferrer) return;

    const existingMeta = document.querySelector<HTMLMetaElement>('meta[name="referrer"]');
    const previousContent = existingMeta?.content;
    const referrerMeta = existingMeta ?? document.createElement('meta');
    referrerMeta.name = 'referrer';
    referrerMeta.content = 'no-referrer';
    if (!existingMeta) document.head.appendChild(referrerMeta);

    return () => {
      if (existingMeta && previousContent !== undefined) {
        existingMeta.content = previousContent;
      } else {
        referrerMeta.remove();
      }
    };
  }, [needsLainNoReferrer]);

  // Carregamento da fonte do vídeo
  useEffect(() => {
    const el = videoRef.current;
    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch {}
      hlsRef.current = null;
    }

    if (objectUrlRef.current) {
      try {
        URL.revokeObjectURL(objectUrlRef.current);
      } catch {}
      objectUrlRef.current = null;
    }

    setError(null);
    setLoading(true);

    if (isYouTubeVideo || isVimeoVideo || isFlashVideo || isFreeTvStudioVideo) {
      setLoading(false);
      return;
    }

    if (isPinterestVideo) {
      loadPinterestWidgets()
        .then(() => {
          window.PinUtils?.build();
          setLoading(false);
        })
        .catch(loadError => {
          console.error('Falha ao carregar o vídeo do Pinterest:', loadError);
          setError('Não foi possível carregar o vídeo do Pinterest.');
          setLoading(false);
        });
      return;
    }

    if (isLainEmbed) return;
    if (isInternetArchiveVideo || isGoogleDriveVideo) return;

    if (!el) return;

    const isHlsStream = /\.m3u8(?:[?#]|$)/i.test(playbackUrl);
    if (isHlsStream) {
      if (Hls.isSupported()) {
        const hls = new Hls({ enableWorker: true, liveDurationInfinity: isRealLiveChannel });
        let fatalRecoveryAttempts = 0;
        let hlsLoadTimeout: number | null = null;
        const armHlsStallTimeout = () => {
          if (hlsLoadTimeout !== null) window.clearTimeout(hlsLoadTimeout);
          hlsLoadTimeout = window.setTimeout(() => {
            setError('A transmissÃ£o parou de carregar. Se travou, clique aqui para reiniciar o canal.');
            setLoading(false);
          }, 15000);
        };
        armHlsStallTimeout();
        hlsRef.current = hls;
        hls.loadSource(playbackUrl);
        hls.attachMedia(el);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (hlsLoadTimeout !== null) {
            window.clearTimeout(hlsLoadTimeout);
            hlsLoadTimeout = null;
          }
          setError(null);
          setLoading(false);
          armHlsStallTimeout();
          el.play().then(() => setIsPlaying(true)).catch(() => setLoading(false));
        });
        hls.on(Hls.Events.FRAG_BUFFERED, () => {
          if (hlsLoadTimeout !== null) {
            window.clearTimeout(hlsLoadTimeout);
            hlsLoadTimeout = null;
          }
          setError(null);
          setLoading(false);
          armHlsStallTimeout();
          if (isRealLiveChannel && el.paused) {
            el.play().then(() => setIsPlaying(true)).catch(() => undefined);
          }
        });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal) return;
          console.error('Erro fatal ao reproduzir o stream HLS:', data);
          if (fatalRecoveryAttempts < 2 && data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            fatalRecoveryAttempts += 1;
            setLoading(true);
            armHlsStallTimeout();
            hls.startLoad();
            return;
          }
          if (fatalRecoveryAttempts < 2 && data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            fatalRecoveryAttempts += 1;
            setLoading(true);
            armHlsStallTimeout();
            hls.recoverMediaError();
            return;
          }
          setError(`Falha HLS: ${data.type} / ${data.details}. Se travou, clique aqui para reiniciar o canal.`);
          setLoading(false);
        });
        return () => {
          if (hlsLoadTimeout !== null) window.clearTimeout(hlsLoadTimeout);
          hls.destroy();
          if (hlsRef.current === hls) hlsRef.current = null;
        };
      }

      if (el.canPlayType('application/vnd.apple.mpegurl')) {
        el.src = playbackUrl;
        el.load();
        el.play().then(() => setIsPlaying(true)).catch(() => setLoading(false));
        return;
      }

      setError('Este navegador não oferece suporte à transmissão HLS.');
      setLoading(false);
      return;
    }

    // Vídeos diretos de terceiros não precisam de CORS para reprodução e
    // alguns hosts não enviam os cabeçalhos CORS necessários.
    el.removeAttribute('crossorigin');
    el.playsInline = true;
    // Comece a buscar dados de reprodução imediatamente em todos os MP4 diretos.
    el.preload = 'auto';

    console.log('URL de vídeo sendo usada:', playbackUrl);

    el.load();

    // tenta iniciar a reprodução e marca como tocando; não usamos Fullscreen API aqui
    el.play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(playError => {
        if (playError?.name === 'NotAllowedError' || playError?.name === 'AbortError') {
          console.log('Reprodução automática bloqueada ou abortada. Clique para iniciar.');
        } else {
          console.error('Erro ao tentar reproduzir:', playError);
        }
      });

    return () => {};
  }, [playbackUrl, catboxVideoUrl, lainUrl, isFlashVideo, isFreeTvStudioVideo, isGoogleDriveVideo, isInternetArchiveVideo, isPinterestVideo, isLainEmbed, isRealLiveChannel, isYouTubeVideo, isVimeoVideo, isTvMode, manualRetryKey, youtubeId]);

  // Aquece o próximo arquivo antes da troca automática ou manual.
  useEffect(() => {
    const prefetchWindowSeconds = isTvMode ? 10 : 30;
    if (duration <= 0 || duration - currentTime > prefetchWindowSeconds) return;
    if (isTvMode && tvCurrentScheduleIndex < 0) return;

    const currentVideo = videoRef.current;
    if (!currentVideo || currentVideo.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) return;
    let bufferedAhead = 0;
    for (let index = 0; index < currentVideo.buffered.length; index += 1) {
      const start = currentVideo.buffered.start(index);
      const end = currentVideo.buffered.end(index);
      if (currentVideo.currentTime >= start && currentVideo.currentTime <= end) {
        bufferedAhead = end - currentVideo.currentTime;
        break;
      }
    }
    // Não disputar banda com o episódio atual se ele ainda não tem uma reserva mínima.
    if (bufferedAhead < 5) return;

    const nextVideo = nextVideoToLoad;
    if (!nextVideo || nextVideo.youtubeId || isPinterestUrl(nextVideo.videoUrl)) return;

    const nextUrl =
      getInternetArchiveFileUrl(nextVideo.videoUrl) ??
      getCatboxVideoUrl(nextVideo.videoUrl) ??
      getLainVideoUrl(nextVideo.videoUrl) ??
      nextVideo.videoUrl;
    if (!/\.(?:mp4|webm|mov|m4v|ogv|m3u8)(?:[?#].*)?$/i.test(nextUrl)) return;
    if (prefetchedTvUrlRef.current === nextUrl) return;

    const preloader = document.createElement('video');
    preloader.preload = 'auto';
    preloader.muted = true;
    preloader.playsInline = true;
    preloader.src = nextUrl;
    preloader.load();
    prefetchedTvVideoRef.current?.pause();
    prefetchedTvVideoRef.current?.removeAttribute('src');
    prefetchedTvVideoRef.current?.load();
    prefetchedTvVideoRef.current = preloader;
    prefetchedTvUrlRef.current = nextUrl;
  }, [currentTime, duration, isTvMode, nextVideoToLoad]);

  useEffect(() => () => {
    prefetchedTvVideoRef.current?.pause();
    prefetchedTvVideoRef.current?.removeAttribute('src');
    prefetchedTvVideoRef.current?.load();
    prefetchedTvVideoRef.current = null;
    prefetchedTvUrlRef.current = null;
  }, []);

  // não usamos fullscreen: deixamos o player preencher a viewport do navegador

  // Volume e mute
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = forceMuted || isMuted;
    }
    youtubePlayerRef.current?.setVolume(Math.round(volume * 100));
  }, [volume, isMuted, forceMuted]);

  const handlePlayPause = useCallback(async () => {
    if (isVimeoVideo) {
      const player = vimeoPlayerRef.current;
      if (!player) return;
      await (isPlaying ? player.pause() : player.play()).catch(() => undefined);
      return;
    }

    if (isYouTubeVideo) {
      const player = youtubePlayerRef.current;
      if (!player) return;

      if (isPlaying) {
        player.pauseVideo?.();
      } else {
        player.playVideo?.();
      }
      return;
    }

    const el = videoRef.current;
    if (!el) return;

    if (isPlaying) el.pause();
    else await el.play().catch(() => {});
  }, [isVimeoVideo, isYouTubeVideo, isPlaying]);

  useEffect(() => {
    const handleSpacebar = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTvMode && !isTvForeground) return;

      const target = event.target;
      if (target instanceof HTMLElement && (
        target.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(target.tagName)
      )) return;

      event.preventDefault();
      void handlePlayPause();
    };

    window.addEventListener('keydown', handleSpacebar);
    return () => window.removeEventListener('keydown', handleSpacebar);
  }, [handlePlayPause, isTvMode, isTvForeground]);

  const handleClose = () => {
    let positionSeconds = currentTime;
    try {
      if (isYouTubeVideo && youtubePlayerRef.current) {
        positionSeconds = youtubePlayerRef.current.getCurrentTime();
      } else if (isVimeoVideo) {
        positionSeconds = currentTime;
      } else if (videoRef.current) {
        positionSeconds = videoRef.current.currentTime;
      }
    } catch {
      // Keep the last time reported by the player if a provider is already closing.
    }
    let durationSeconds = duration;
    try {
      if (isYouTubeVideo && youtubePlayerRef.current) {
        durationSeconds = youtubePlayerRef.current.getDuration();
      } else if (videoRef.current && Number.isFinite(videoRef.current.duration)) {
        durationSeconds = videoRef.current.duration;
      }
    } catch {
      // Preserve the last duration reported by the player if it is closing.
    }
    onClose(positionSeconds, durationSeconds);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isSeekDisabled) return;
    const v = parseFloat(e.target.value || '0');
    setCurrentTime(v);
    if (videoRef.current) videoRef.current.currentTime = v;
    if (youtubePlayerRef.current) youtubePlayerRef.current.seekTo(v, true);
    if (isVimeoVideo) vimeoPlayerRef.current?.setCurrentTime(v).catch(() => undefined);
  };

  const seekLiveChannel = (offsetSeconds: number) => {
    const element = videoRef.current;
    if (!isRealLiveChannel || !element || element.seekable.length === 0) return;

    const firstSeekableStart = element.seekable.start(0);
    const lastSeekableEnd = element.seekable.end(element.seekable.length - 1);
    const safeEnd = Math.max(firstSeekableStart, lastSeekableEnd - 0.5);
    let nextPosition = Math.max(firstSeekableStart, Math.min(safeEnd, element.currentTime + offsetSeconds));

    if (offsetSeconds === 0) {
      const liveSyncPosition = hlsRef.current?.liveSyncPosition;
      nextPosition = Number.isFinite(liveSyncPosition)
        ? Math.max(firstSeekableStart, Math.min(safeEnd, liveSyncPosition))
        : safeEnd;
    }

    try {
      element.currentTime = nextPosition;
      setCurrentTime(nextPosition);
    } catch (seekError) {
      console.warn('NÃ£o foi possÃ­vel buscar nesse trecho da transmissÃ£o ao vivo.', seekError);
    }
  };

  const handleSeekBy = (offsetSeconds: number) => {
    if (isSeekDisabled) return;

    if (isVimeoVideo && vimeoPlayerRef.current) {
      const player = vimeoPlayerRef.current;
      player.getCurrentTime()
        .then(position => player.getDuration().then(seekDuration => ({ position, seekDuration })))
        .then(({ position, seekDuration }) => {
          const nextPosition = Math.max(0, Math.min(seekDuration || Number.POSITIVE_INFINITY, position + offsetSeconds));
          setCurrentTime(nextPosition);
          return player.setCurrentTime(nextPosition);
        })
        .catch(seekError => console.warn('NÃ£o foi possÃ­vel buscar no vÃ­deo do Vimeo.', seekError));
      return;
    }

    let position = currentTime;
    let seekDuration = duration;
    if (youtubePlayerRef.current) {
      position = youtubePlayerRef.current.getCurrentTime();
      seekDuration = youtubePlayerRef.current.getDuration();
    } else if (videoRef.current) {
      position = videoRef.current.currentTime;
      seekDuration = videoRef.current.duration;
    }

    const upperBound = seekDuration > 0 ? seekDuration : Number.POSITIVE_INFINITY;
    const nextPosition = Math.max(0, Math.min(upperBound, position + offsetSeconds));
    setCurrentTime(nextPosition);
    if (youtubePlayerRef.current) youtubePlayerRef.current.seekTo(nextPosition, true);
    else if (videoRef.current) videoRef.current.currentTime = nextPosition;
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    setIsMuted(v === 0);
    if (videoRef.current) videoRef.current.volume = v;
    youtubePlayerRef.current?.setVolume(Math.round(v * 100));
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    if (videoRef.current) videoRef.current.muted = newMuted;
    if (youtubePlayerRef.current) {
      if (newMuted) youtubePlayerRef.current.mute();
      else youtubePlayerRef.current.unMute();
    }
    setIsMuted(newMuted);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const formatTime = (time: number) => {
    if (!Number.isFinite(time) || time <= 0) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      className={isPipMode
        ? 'fixed bottom-4 right-4 z-[110] aspect-video w-[min(320px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-white/20 bg-black shadow-2xl'
        : 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 overflow-hidden'}
      onMouseMove={revealControls}
      onTouchStart={revealControls}
    >
      {isPipMode && onPipExpand && (
        <button
          type="button"
          onClick={onPipExpand}
          className="absolute right-12 top-2 z-[4] rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white hover:bg-black"
        >
          Expandir
        </button>
      )}
      {isPipMode && onPipClose && (
        <button
          type="button"
          onClick={onPipClose}
          aria-label="Fechar mini-player"
          className="absolute right-2 top-2 z-[4] rounded-full bg-black/70 p-1 text-white hover:bg-black"
        >
          <X size={14} />
        </button>
      )}
      <div className={`relative w-full ${isPipMode ? 'h-full' : ''}`}>
        <div
          className={`relative w-full ${effectiveFillViewport || isFullscreen ? 'max-w-none' : 'max-w-4xl mx-auto'} ${isPipMode ? 'h-full' : ''}`}
          style={{
            background: '#000',
            height: effectiveFillViewport || isFullscreen ? '100vh' : isPipMode ? '100%' : undefined,
          }}
        >
          {loading && (
            <div
              className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-3 bg-black/50 text-white"
              role="status"
              aria-live="polite"
            >
              <div
                className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white"
                aria-hidden="true"
              />
              <span>Carregando...</span>
            </div>
          )}
          {error && (
            <div
              style={{
                position: 'absolute',
                left: 12,
                top: 12,
                color: 'salmon',
                zIndex: 2,
              }}
            >
              {error}
            </div>
          )}
          {isFlashVideo ? (
            <RufflePlayer source={video.videoUrl} title={video.title} />
          ) : isYouTubeVideo ? (
            <div
              className={`relative w-full ${effectiveFillViewport || isFullscreen ? 'fullscreen' : ''}`}
              style={effectiveFillViewport || isFullscreen ? { height: '100vh' } : { height: isPipMode ? '100%' : undefined, paddingTop: isPipMode ? undefined : '56.25%' }}
            >
              <div
                ref={youtubeContainerRef}
                aria-label={video.title}
                className="absolute inset-0 h-full w-full"
              />
            </div>
          ) : isVimeoVideo ? (
            <div
              className={`relative w-full ${effectiveFillViewport || isFullscreen ? 'fullscreen' : ''}`}
              style={effectiveFillViewport || isFullscreen ? { height: '100vh' } : { height: isPipMode ? '100%' : undefined, paddingTop: isPipMode ? undefined : '56.25%' }}
            >
              <div
                ref={vimeoContainerRef}
                aria-label={video.title}
                className="absolute inset-0 h-full w-full"
              />
            </div>
          ) : isPinterestVideo ? (
            <div
              className={`flex w-full items-center justify-center overflow-auto ${effectiveFillViewport || isFullscreen ? 'h-screen' : isPipMode ? 'h-full' : 'aspect-video'}`}
            >
              <a
                ref={pinterestEmbedRef}
                href={video.videoUrl}
                data-pin-do="embedPin"
                data-pin-width="large"
                className="text-white underline"
              >
                Abrir vídeo no Pinterest
              </a>
            </div>
          ) : isLainEmbed ? (
            <div
              className="relative w-full"
              style={effectiveFillViewport || isFullscreen ? { height: '100vh' } : { height: isPipMode ? '100%' : undefined, paddingTop: isPipMode ? undefined : '56.25%' }}
            >
              <iframe
                key={manualRetryKey}
                src={lainUrl ?? undefined}
                title={video.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                onLoad={() => setLoading(false)}
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          ) : isInternetArchiveVideo ? (
            <div
              className="relative w-full"
              style={effectiveFillViewport || isFullscreen ? { height: '100vh' } : { height: isPipMode ? '100%' : undefined, paddingTop: isPipMode ? undefined : '56.25%' }}
            >
              <iframe
                key={manualRetryKey}
                src={internetArchiveEmbedUrl ?? undefined}
                title={video.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                onLoad={() => setLoading(false)}
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          ) : isGoogleDriveVideo ? (
            <div
              className="relative w-full"
              style={effectiveFillViewport || isFullscreen ? { height: '100vh' } : { height: isPipMode ? '100%' : undefined, paddingTop: isPipMode ? undefined : '56.25%' }}
            >
              <iframe
                key={manualRetryKey}
                src={googleDriveEmbedUrl ?? undefined}
                title={video.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                onLoad={() => setLoading(false)}
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          ) : isFreeTvStudioVideo ? (
            <div
              className="relative w-full"
              style={effectiveFillViewport || isFullscreen ? { height: '100vh' } : { height: isPipMode ? '100%' : undefined, paddingTop: isPipMode ? undefined : '56.25%' }}
            >
              <iframe
                key={manualRetryKey}
                src={video.videoUrl}
                title={video.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                onLoad={() => setLoading(false)}
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          ) : (
            <video 
              ref={videoRef}
              preload="auto"
              muted={forceMuted || isMuted}
              className="w-full"
              onClick={handlePlayPause}
              onEnded={onEnded}
              controls={false}
              style={{
                position: effectiveFillViewport || isFullscreen ? 'absolute' : undefined,
                top: 0,
                left: 0,
                width: '100%',
                height: effectiveFillViewport || isFullscreen ? '100vh' : isPipMode ? '100%' : 'auto',
                background: '#000',
                objectFit: 'contain',
              }}
            >
              <source src={playbackUrl} type={getVideoMimeType(playbackUrl)} />
              Seu navegador não suporta a tag de vídeo ou o formato MP4 não é reconhecido.
            </video>
          )}

          {!isFlashVideo && !isPinterestVideo && !isInternetArchiveVideo && !isGoogleDriveVideo && !isFreeTvStudioVideo && !isLainEmbed ? (
            <div
              className={`absolute bottom-0 left-0 right-0 z-[2] bg-gradient-to-t from-black to-transparent p-4 transition-opacity duration-300 ${
                showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <button onClick={handlePlayPause} className="text-white">
                  {isPlaying ? <Pause /> : <Play />}
                </button>
                {isRealLiveChannel ? (
                  <div className="flex flex-1 items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => seekLiveChannel(-10)}
                      aria-label="Voltar 10 segundos na transmissão"
                      title="Voltar 10 segundos"
                      className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold text-white transition hover:bg-white/25"
                    >
                      -10s
                    </button>
                    <button
                      type="button"
                      onClick={() => seekLiveChannel(0)}
                      aria-label="Voltar para ao vivo"
                      title="Voltar para o ponto ao vivo"
                      className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-1.5 text-sm font-bold tracking-wide text-white"
                    >
                      <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> AO VIVO
                    </button>
                    <button
                      type="button"
                      onClick={() => seekLiveChannel(10)}
                      aria-label="Avançar 10 segundos na transmissão"
                      title="Avançar 10 segundos"
                      className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold text-white transition hover:bg-white/25"
                    >
                      +10s
                    </button>
                  </div>
                ) : (
                  <>
                    <button type="button" onClick={() => handleSeekBy(-10)} disabled={isSeekDisabled} aria-label="Voltar 10 segundos" title="Voltar 10 segundos" className="mx-2 inline-flex items-center gap-1 text-white disabled:cursor-not-allowed disabled:opacity-60">
                      <span className="text-sm font-semibold">-10s</span>
                    </button>
                    <input type="range" min={0} max={duration || 0} value={currentTime} onChange={handleSeek} disabled={isSeekDisabled} aria-label={isSeekDisabled ? 'Busca desativada na transmissão ao vivo' : 'Buscar no vídeo'} title={isSeekDisabled ? 'A busca fica desativada na transmissão ao vivo' : undefined} className={`mx-4 flex-grow ${isSeekDisabled ? 'cursor-not-allowed opacity-60' : ''}`} />
                    <button type="button" onClick={() => handleSeekBy(10)} disabled={isSeekDisabled} aria-label="Avançar 10 segundos" title="Avançar 10 segundos" className="mx-2 inline-flex items-center gap-1 text-white disabled:cursor-not-allowed disabled:opacity-60">
                      <span className="text-sm font-semibold">+10s</span>
                    </button>
                    <div className="text-white text-sm">{formatTime(currentTime)} / {formatTime(duration)}</div>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <button onClick={toggleMute} className="text-white mr-2">
                    {isMuted ? <VolumeOff /> : <Volume />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-24"
                  />
                </div>

                <div>
                  <button onClick={onToggleFavorite} className="text-white mr-4">
                    <Heart fill={isFavorite ? 'red' : 'none'} />
                  </button>
                  <button onClick={toggleFullscreen} className="text-white">
                    <Maximize />
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {showSeriesRecommendation && recommendedSeries?.length ? (
        <div
          className="fixed inset-0 z-[10002] flex items-center justify-center bg-black/80 p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="series-recommendation-title"
        >
          <div className="max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-slate-900 text-white shadow-2xl">
            <div className="space-y-2 p-6 pb-3">
              <p className="text-sm font-semibold uppercase tracking-wide text-sky-300">Série finalizada!</p>
              <h2 id="series-recommendation-title" className="text-2xl font-bold">Escolha uma série para assistir</h2>
            </div>
            <div className="grid gap-4 px-6 pb-5 sm:grid-cols-2 lg:grid-cols-3">
              {recommendedSeries.map((series) => (
                <article key={series.video.categoryId ?? series.video.id} className="overflow-hidden rounded-xl border border-white/10 bg-slate-800">
                  <img
                    src={series.trailerVideo?.youtubeId
                      ? `https://img.youtube.com/vi/${series.trailerVideo.youtubeId}/hqdefault.jpg`
                      : series.trailerVideo?.externalThumbnail ?? series.video.externalThumbnail}
                    alt={`Trailer de ${series.name}`}
                    loading="lazy"
                    className="aspect-video w-full object-cover"
                  />
                  <div className="space-y-3 p-4">
                    <h3 className="text-lg font-semibold">{series.name}</h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => onVideoSelect(series.video)}
                        className="rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold hover:bg-sky-500"
                      >
                        Assistir série
                      </button>
                      {series.trailerVideo && (
                        <button
                          onClick={() => onVideoSelect(series.trailerVideo!)}
                          className="rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20"
                        >
                          Ver trailer
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="px-6 pb-6">
              <button onClick={handleClose} className="rounded-lg bg-white/10 px-4 py-2 font-semibold hover:bg-white/20">
                Voltar ao catálogo
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {video.realChannelCountry && (
        <>
          <div className={`absolute right-4 top-4 z-[10001] flex flex-col items-end gap-2 transition-opacity ${
            showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}>
            {(video.realChannelVariants?.length ?? 0) > 1 && (
              <button
                type="button"
                onClick={() => setShowRealChannelMenu(current => current === 'countries' ? null : 'countries')}
                className="rounded-full bg-black/75 px-4 py-3 text-sm font-medium text-white shadow-lg"
              >
                Trocar país · {video.realChannelCountry}
              </button>
            )}
            {realChannelOptions.length > 1 && (
              <button
                type="button"
                onClick={() => setShowRealChannelMenu(current => current === 'channels' ? null : 'channels')}
                className="rounded-full bg-black/75 px-4 py-3 text-sm font-medium text-white shadow-lg"
              >
                Trocar canal
              </button>
            )}
            <button
              type="button"
              onClick={handleManualRetry}
              className="rounded-full border border-white/30 bg-black/75 px-4 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
              aria-label="Se travou, clique aqui para reiniciar o canal"
            >
              Se travou, clique aqui
            </button>
          </div>
          {showRealChannelMenu && (
            <div className="fixed inset-0 z-[10003] flex items-start justify-end bg-black/60 p-4 pt-16" role="dialog" aria-modal="true">
              <section className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-950 p-4 text-white shadow-2xl">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">
                    {showRealChannelMenu === 'countries' ? 'Trocar país' : 'Canais reais'}
                  </h2>
                  <button type="button" onClick={() => setShowRealChannelMenu(null)} className="rounded-full px-3 py-1 hover:bg-white/10">Fechar</button>
                </div>
                <div className="space-y-2">
                  {showRealChannelMenu === 'countries'
                    ? video.realChannelVariants?.map(variant => (
                      <button
                        key={variant.country}
                        type="button"
                        onClick={() => {
                          onRealChannelVariantSelect?.(variant.country, variant.videoUrl);
                          setShowRealChannelMenu(null);
                        }}
                        className={`block w-full rounded-xl px-4 py-3 text-left hover:bg-white/10 ${variant.country === video.realChannelCountry ? 'bg-white/10 font-semibold' : ''}`}
                      >
                        {video.title} · {variant.country}
                      </button>
                    ))
                    : realChannelOptions.map(channel => (
                      <button
                        key={channel.id}
                        type="button"
                        onClick={() => {
                          onRealChannelSelect?.(channel);
                          setShowRealChannelMenu(null);
                        }}
                        className={`block w-full rounded-xl px-4 py-3 text-left hover:bg-white/10 ${channel.id === video.id ? 'bg-white/10 font-semibold' : ''}`}
                      >
                        {channel.title} · {channel.realChannelCountry}
                      </button>
                    ))}
                </div>
              </section>
            </div>
          )}
        </>
      )}
      {isTvMode && (
        <>
          <button
            type="button"
            onClick={() => {
              setShowTvSchedule(true);
              revealControls();
            }}
            aria-label="Ver programação da TV"
            title="Programação"
            className={`absolute right-4 top-4 z-[10001] inline-flex items-center gap-2 rounded-full bg-black/75 px-4 py-3 text-sm font-medium text-white shadow-lg transition-opacity ${
              showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <ListVideo size={18} />
            <span>Programação</span>
          </button>

          {showTvSchedule && (
            <div
              className="fixed inset-0 z-[10003] flex justify-end bg-black/70"
              role="dialog"
              aria-modal="true"
              aria-labelledby="tv-schedule-title"
            >
              <section className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-slate-950 text-white shadow-2xl">
                <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div>
                    <h2 id="tv-schedule-title" className="text-xl font-semibold">Programação da TV</h2>
                    <p className="mt-1 text-sm text-slate-400">Episódios aleatórios em sequência</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTvSchedule(false)}
                    aria-label="Fechar programação"
                    className="rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </header>
                {tvChannels.length > 0 && (
                  <div className="border-b border-white/10 px-4 py-3">
                    <h3 className="mb-2 text-sm font-semibold text-slate-200">Assistir outros canais</h3>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {tvChannels.map(channel => {
                        const isCurrentChannel = channel.id === tvCurrentChannelId;
                        return (
                          <button
                            key={channel.id}
                            type="button"
                            disabled={isCurrentChannel}
                            onClick={() => {
                              onTvChannelSelect?.(
                                channel.id,
                                playbackPositionRef.current,
                                playbackDurationRef.current,
                                tvCurrentChannelId,
                              );
                              setShowTvSchedule(false);
                            }}
                            className={`shrink-0 rounded-full border px-3 py-2 text-sm transition ${
                              isCurrentChannel
                                ? 'border-red-400 bg-red-500/15 text-red-200'
                                : 'border-white/15 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            {channel.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="flex-1 space-y-2 overflow-y-auto p-4">
                  {tvSchedule.map((scheduledVideo, index) => {
                    const isOnAir = scheduledVideo.id === tvCurrentVideoId;
                    return (
                      <div
                        key={scheduledVideo.id}
                        className={`flex items-center gap-3 rounded-xl p-2 ${isOnAir ? 'bg-red-500/15 ring-1 ring-red-400/60' : 'bg-white/5'}`}
                      >
                        <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-black">
                            <img
                              src={scheduledVideo.externalThumbnail}
                              alt=""
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{scheduledVideo.title}</p>
                          <p className="truncate text-xs text-slate-400">{scheduledVideo.category}</p>
                          <p className={`mt-1 text-xs font-semibold ${isOnAir ? 'text-red-300' : 'text-slate-500'}`}>
                            {isOnAir
                              ? 'NO AR'
                              : index < tvCurrentScheduleIndex
                                ? 'EXIBIDO'
                                : `A SEGUIR · ${index - Math.max(tvCurrentScheduleIndex, 0)}`}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  {tvSchedule.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-400">A programação está vazia.</p>
                  )}
                </div>
              </section>
            </div>
          )}
        </>
      )}

      {!isTvMode && seriesSeasons.some(season => season.episodes.length > 0) && (
        <>
          <button
            type="button"
            onClick={() => {
              setShowEpisodePicker(true);
              revealControls();
            }}
            aria-label="Escolher episódio ou temporada"
            title="Episódios e temporadas"
            className={`absolute right-4 top-4 z-[10001] inline-flex items-center gap-2 rounded-full bg-black/75 px-4 py-3 text-sm font-medium text-white shadow-lg transition-opacity ${
              showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <ListVideo size={18} />
            <span>Episódios</span>
          </button>

          {showEpisodePicker && (
            <div
              className="fixed inset-0 z-[10003] flex justify-end bg-black/70"
              role="dialog"
              aria-modal="true"
              aria-labelledby="episode-picker-title"
            >
              <section className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-slate-950 text-white shadow-2xl">
                <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div className="min-w-0">
                    <h2 id="episode-picker-title" className="text-xl font-semibold">Episódios e temporadas</h2>
                    <p className="mt-1 truncate text-sm text-slate-400">{video.category}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowEpisodePicker(false)}
                    aria-label="Fechar lista de episódios"
                    className="ml-3 rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </header>

                {seriesSeasons.length > 1 && (
                  <div className="border-b border-white/10 p-4">
                    <label htmlFor="episode-picker-season" className="mb-2 block text-sm font-medium text-slate-300">
                      Temporada
                    </label>
                    <select
                      id="episode-picker-season"
                      value={selectedEpisodeSeason?.id ?? ''}
                      onChange={event => setEpisodePickerSeasonId(event.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-white outline-none focus:border-sky-400"
                    >
                      {seriesSeasons.filter(season => season.episodes.length > 0).map(season => (
                        <option key={season.id} value={season.id}>{season.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex-1 space-y-2 overflow-y-auto p-4">
                  {selectedEpisodeSeason?.episodes.map((episode, index) => {
                    const isCurrentEpisode = episode.id === video.id;
                    return (
                      <button
                        key={episode.id}
                        type="button"
                        onClick={() => {
                          setShowEpisodePicker(false);
                          onVideoSelect(episode);
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition ${
                          isCurrentEpisode
                            ? 'bg-sky-500/20 ring-1 ring-sky-400/60'
                            : 'bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-black">
                          <img
                            src={episode.externalThumbnail}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{episode.title || `Episódio ${index + 1}`}</span>
                          <span className={`mt-1 block text-xs ${isCurrentEpisode ? 'text-sky-300' : 'text-slate-400'}`}>
                            {isCurrentEpisode ? 'REPRODUZINDO' : `Episódio ${index + 1}`}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                  {!selectedEpisodeSeason && (
                    <p className="py-8 text-center text-sm text-slate-400">Nenhum episódio disponível.</p>
                  )}
                </div>
              </section>
            </div>
          )}
        </>
      )}

      <button
        onClick={handleClose}
        aria-label="Voltar"
        title="Voltar"
        onFocus={revealControls}
        onBlur={scheduleControlsHide}
        className={`absolute top-4 left-4 text-white bg-black bg-opacity-70 p-3 rounded-full shadow-lg transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{ zIndex: 9999 }}
      >
        <ArrowLeft size={18} />
      </button>

      {nextEpisodeCountdown !== null && (
        <div className="absolute bottom-8 right-8 z-[10001] flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/90 p-2 text-white shadow-xl backdrop-blur-sm">
          <button
            onClick={playNextEpisode}
            className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10"
          >
            Próximo episódio em <span className="font-bold tabular-nums">{nextEpisodeCountdown}</span>
          </button>
          <button
            onClick={cancelNextEpisode}
            aria-label="Cancelar próximo episódio"
            title="Cancelar"
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="fixed bottom-8 left-8 z-[10001] text-left text-white drop-shadow-lg">
        {showAgeRating && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-lg border px-4 py-3 text-sm font-medium text-white shadow-lg ${
              video.ageRating === '10'
                ? 'border-blue-300 bg-blue-600'
                : video.ageRating === '12'
                  ? 'border-yellow-300 bg-yellow-600'
                  : video.ageRating === '16'
                    ? 'border-red-300 bg-red-600'
                  : video.ageRating === '14'
                    ? 'border-orange-300 bg-orange-600'
                    : 'border-green-300 bg-green-700'
            }`}
          >
            Classificação indicativa: <span className="font-bold">{video.ageRating}</span>
          </div>
        )}
      </div>
    </div>
  );
};
