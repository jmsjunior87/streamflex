import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

const youtubeThumbnailFallbacks = [
  "maxresdefault.jpg",
  "sddefault.jpg",
  "hqdefault.jpg",
  "mqdefault.jpg",
  "default.jpg",
]

export function getFallbackThumbnailUrl(url: string) {
  const index = youtubeThumbnailFallbacks.findIndex((fallback) =>
    url.endsWith(fallback),
  )

  if (index === -1 || index === youtubeThumbnailFallbacks.length - 1) {
    return url
  }

  return url.replace(youtubeThumbnailFallbacks[index], youtubeThumbnailFallbacks[index + 1])
}

export function getAgeRatingClassName(ageRating: string) {
  if (ageRating === "10") return "bg-blue-500"
  if (ageRating === "12") return "bg-yellow-500"
  if (ageRating === "16") return "bg-red-600"
  return ageRating === "14" ? "bg-orange-500" : "bg-green-500"
}

export function updateImageContainerAspectRatio(image: HTMLImageElement) {
  if (!image.naturalWidth || !image.naturalHeight || !image.parentElement) {
    return
  }

  image.parentElement.style.aspectRatio = `${image.naturalWidth} / ${image.naturalHeight}`
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
