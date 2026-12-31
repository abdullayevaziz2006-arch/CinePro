export type ModuleSlug =
  | "all"
  | "movies"
  | "series"
  | "cartoons"
  | "uz-video"
  | "anime"
  | "concerts";

export type ProviderSlug = "wink" | "start" | "rizanova" | "viju" | "original";

export type VideoQuality = "4K UHD" | "Full HD" | "HD";

export type SortOption = "popular" | "rating_imdb" | "rating_kp" | "newest";

export interface ModuleConfig {
  slug: ModuleSlug;
  moduleId: number;
  labelUz: string;
  labelRu: string;
  descriptionUz: string;
  allowedContentTypes: ContentType[];
}

export type ContentType =
  | "movie"
  | "series"
  | "cartoon"
  | "uz-video"
  | "anime"
  | "concert";

export interface GenreItem {
  id: string;
  nameUz: string;
  nameRu: string;
  tmdbId?: number;
  modules: Exclude<ModuleSlug, "all">[];
}

export interface CatalogItem {
  id: string;
  source: "local" | "tmdb";
  tmdbId?: number;
  module: Exclude<ModuleSlug, "all">;
  moduleId: number;
  contentType: ContentType;
  title: string;
  originalTitle?: string;
  tagline?: string;
  description: string;
  year: number;
  country: string;
  genres: string[]; // GenreItem ids
  genreNames: string[];
  ratingImdb: number;
  ratingKp: number;
  ageRating: "0+" | "6+" | "12+" | "16+" | "18+";
  quality: VideoQuality;
  durationMinutes: number;
  seasonsCount?: number;
  provider: ProviderSlug;
  isFree: boolean;
  isUzbek: boolean;
  downloadable: boolean;
  languages: string[];
  cast: string[];
  director?: string;
  posterUrl: string;
  backdropUrl: string;
  hlsUrl: string;
  fallbackMp4Url?: string;
  youtubeTrailerKey?: string;
  accentColor: string;
  featured?: boolean;
  popularity: number;
}

export interface FilterQuery {
  module: ModuleSlug;
  providers: ProviderSlug[];
  genres: string[];
  yearFrom?: number;
  yearTo?: number;
  year?: number;
  country?: string;
  minImdb?: number;
  minKp?: number;
  quality?: VideoQuality;
  isFree?: boolean;
  isUzbek?: boolean;
  downloadable?: boolean;
  q?: string;
  sort?: SortOption;
  page?: number;
  limit?: number;
}

export interface FacetCounts {
  byModule: Record<ModuleSlug, number>;
  byProvider: Record<ProviderSlug, number>;
  availableGenres: Array<GenreItem & { count: number }>;
  availableCountries: Array<{ name: string; count: number }>;
  availableYears: number[];
}

export interface CatalogApiResponse {
  items: CatalogItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  facets: FacetCounts;
  meta: {
    module: ModuleSlug;
    moduleId: number;
    dataSource: "tmdb+local" | "local";
    tmdbConfigured: boolean;
    strictModuleIsolation: boolean;
    excludedLeakedTypes: string[];
    queryMs: number;
    apiUrl: string;
  };
}
