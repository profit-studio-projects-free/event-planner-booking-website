// Centralized image URLs so they're trivial to swap later.
// All sources are premium event-planning Unsplash photography.

export const heroImages = {
  primary:
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=80",
  secondary:
    "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
  detail:
    "https://images.unsplash.com/photo-1478145046317-39f10e56b5e9?auto=format&fit=crop&w=1200&q=80",
};

export const aboutImages = {
  founder:
    "https://images.unsplash.com/photo-1573164574511-73c773193279?auto=format&fit=crop&w=1200&q=80",
  studio:
    "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80",
};

export const storyImages = [
  "https://images.unsplash.com/photo-1530023367847-a683933f4172?auto=format&fit=crop&w=1100&q=80",
  "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1100&q=80",
  "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1100&q=80",
];

// Heuristic mapping by service name keyword → image url.
// Falls back to a default if no keyword matches.
const SERVICE_IMAGE_RULES: Array<{ keywords: string[]; url: string }> = [
  {
    keywords: ["consult", "discovery", "intro"],
    url: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1100&q=80",
  },
  {
    keywords: ["full", "complete", "full-service", "premium"],
    url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1100&q=80",
  },
  {
    keywords: ["design", "styling", "floral", "decor"],
    url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1100&q=80",
  },
  {
    keywords: ["vendor", "coordination"],
    url: "https://images.unsplash.com/photo-1554941829-202a0b2403b8?auto=format&fit=crop&w=1100&q=80",
  },
  {
    keywords: ["day", "day-of", "month-of"],
    url: "https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&w=1100&q=80",
  },
  {
    keywords: ["corporate", "brand", "launch"],
    url: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1100&q=80",
  },
  {
    keywords: ["wedding", "bridal"],
    url: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1100&q=80",
  },
  {
    keywords: ["proposal", "engagement"],
    url: "https://images.unsplash.com/photo-1525772764200-be829a350797?auto=format&fit=crop&w=1100&q=80",
  },
];

const FALLBACK_SERVICE_IMAGES = [
  "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1100&q=80",
  "https://images.unsplash.com/photo-1478145046317-39f10e56b5e9?auto=format&fit=crop&w=1100&q=80",
  "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1100&q=80",
];

export const imageForService = (name: string, index = 0) => {
  const n = (name || "").toLowerCase();
  const match = SERVICE_IMAGE_RULES.find((r) =>
    r.keywords.some((k) => n.includes(k))
  );
  if (match) return match.url;
  return FALLBACK_SERVICE_IMAGES[index % FALLBACK_SERVICE_IMAGES.length];
};
