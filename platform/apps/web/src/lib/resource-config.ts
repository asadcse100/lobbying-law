export const RESOURCE_CATEGORIES = {
  photos: {
    index: "01",
    eyebrow: "VISUAL ARCHIVE",
    title: "Photo Gallery",
    titleBn: "ছবি সংগ্রহ",
    description: "A curated visual record of institutional events, mediation activities, conferences and professional engagements.",
    descriptionBn: "প্রাতিষ্ঠানিক আয়োজন, মধ্যস্থতা কার্যক্রম, সম্মেলন ও পেশাগত সম্পৃক্ততার নির্বাচিত আলোকচিত্র।",
    cardDescription: "Institutional events, meetings, conferences and moments from our work.",
    cardDescriptionBn: "প্রাতিষ্ঠানিক আয়োজন, সভা, সম্মেলন ও কার্যক্রমের নির্বাচিত ছবি।",
    emptyTitle: "The photo collection is being prepared",
    emptyTitleBn: "ছবির সংগ্রহ প্রস্তুত করা হচ্ছে",
    emptyDescription: "Approved photographs will appear here. Add a Resource / download entry in CMS and set its library type to Photo.",
    emptyDescriptionBn: "অনুমোদিত ছবি এখানে প্রকাশিত হবে। CMS থেকে Resource / download তৈরি করে Library type হিসেবে Photo নির্বাচন করুন।",
    mark: "PH",
  },
  videos: {
    index: "02",
    eyebrow: "VIDEO LIBRARY",
    title: "Video Library",
    titleBn: "ভিডিও লাইব্রেরি",
    description: "Watch institutional messages, explainers, recorded discussions and learning resources from our professional platform.",
    descriptionBn: "প্রাতিষ্ঠানিক বার্তা, ব্যাখ্যামূলক ভিডিও, আলোচনা এবং শেখার উপকরণ দেখুন।",
    cardDescription: "Briefings, explainers, recorded discussions and learning sessions.",
    cardDescriptionBn: "ব্রিফিং, ব্যাখ্যামূলক ভিডিও, রেকর্ডেড আলোচনা ও শেখার সেশন।",
    emptyTitle: "Video resources will be published here",
    emptyTitleBn: "ভিডিও কনটেন্ট শিগগির প্রকাশিত হবে",
    emptyDescription: "Add a Resource / download entry in CMS, set its library type to Video, and provide a secure video URL.",
    emptyDescriptionBn: "CMS থেকে Resource / download তৈরি করে Library type হিসেবে Video নির্বাচন করুন এবং HTTPS video URL দিন।",
    mark: "▶",
  },
  ebooks: {
    index: "03",
    eyebrow: "DIGITAL READING ROOM",
    title: "E-books & Guides",
    titleBn: "ই-বুক ও গাইড",
    description: "Access practical guides, institutional publications, reference documents and downloadable learning materials.",
    descriptionBn: "ব্যবহারিক গাইড, প্রাতিষ্ঠানিক প্রকাশনা, রেফারেন্স নথি ও ডাউনলোডযোগ্য শেখার উপকরণ সংগ্রহ করুন।",
    cardDescription: "E-books, practical guides, reference documents and downloadable materials.",
    cardDescriptionBn: "ই-বুক, ব্যবহারিক গাইড, রেফারেন্স নথি ও ডাউনলোডযোগ্য উপকরণ।",
    emptyTitle: "Guides and e-books will appear here",
    emptyTitleBn: "ই-বুক ও গাইড শিগগির প্রকাশিত হবে",
    emptyDescription: "Add a Resource / download entry in CMS, choose E-book / guide, and provide a secure download URL.",
    emptyDescriptionBn: "CMS থেকে Resource / download তৈরি করে E-book / guide নির্বাচন করুন এবং নিরাপদ ডাউনলোড URL দিন।",
    mark: "Aa",
  },
  publications: {
    index: "04",
    eyebrow: "RESEARCH & PUBLICATIONS",
    title: "Research & Publications",
    titleBn: "গবেষণা ও প্রকাশনা",
    description: "Explore editorial research briefs, policy analysis, institutional reports and perspectives on law, business and mediation.",
    descriptionBn: "আইন, ব্যবসা, নীতি ও মধ্যস্থতা বিষয়ে গবেষণা-সংক্ষিপ্ত, নীতিবিশ্লেষণ, প্রাতিষ্ঠানিক প্রতিবেদন ও মতামত পড়ুন।",
    cardDescription: "Research briefs, policy analysis, institutional reports and expert perspectives.",
    cardDescriptionBn: "গবেষণা-সংক্ষিপ্ত, নীতিবিশ্লেষণ, প্রাতিষ্ঠানিক প্রতিবেদন ও বিশেষজ্ঞ মতামত।",
    emptyTitle: "Research publications will appear here",
    emptyTitleBn: "গবেষণা ও প্রকাশনা শিগগির প্রকাশিত হবে",
    emptyDescription: "Create and publish Research / publication entries from Admin Panel → CMS & Content.",
    emptyDescriptionBn: "Admin Panel → CMS & Content থেকে Research / publication তৈরি করে Publish করুন।",
    mark: "§",
  },
} as const;

export type ResourceCategory = keyof typeof RESOURCE_CATEGORIES;

export type ResourceEntry = {
  id: number;
  content_type?: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  published_at: string | null;
  metadata: Record<string, unknown> | null;
};

export function isResourceCategory(value: string): value is ResourceCategory {
  return Object.prototype.hasOwnProperty.call(RESOURCE_CATEGORIES, value);
}

export function resourceContentType(category: ResourceCategory): "resource" | "publication" {
  return category === "publications" ? "publication" : "resource";
}

export function safeResourceUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (!url || url.includes("\\") || /[\x00-\x20]/.test(url)) return "";
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? url : "";
  } catch {
    return "";
  }
}

export function resourceImage(entry: ResourceEntry): string {
  const metadata = entry.metadata ?? {};
  for (const value of [metadata.cover_image, metadata.photo_url, metadata.image_url, metadata.thumbnail_url]) {
    const safe = safeResourceUrl(value);
    if (safe) return safe;
  }
  return "";
}

function normalized(value: unknown): string {
  return String(value ?? "").trim().toLowerCase().replace(/[_\s]+/g, "-");
}

export function resourceMatchesCategory(entry: ResourceEntry, category: ResourceCategory): boolean {
  if (category === "publications") return true;
  const metadata = entry.metadata ?? {};
  const explicitType = metadata.resource_type ?? metadata.resource_kind ?? metadata.media_type ?? metadata.kind;
  const kind = normalized(explicitType);
  const aliases: Record<Exclude<ResourceCategory, "publications">, string[]> = {
    photos: ["photo", "photos", "image", "images", "gallery", "photo-gallery"],
    videos: ["video", "videos", "webinar", "recording", "video-library"],
    ebooks: ["ebook", "e-book", "book", "guide", "guides", "document", "documents", "report", "reports", "form", "forms", "download"],
  };
  if (kind) return aliases[category].includes(kind);

  const categoryText = normalized(metadata.category);
  if (category === "photos") {
    return Boolean(metadata.photo_url || metadata.image_url || metadata.cover_image)
      && ["photo", "photos", "image", "images", "gallery"].some((value) => categoryText.includes(value));
  }
  if (category === "videos") {
    return Boolean(metadata.video_url || metadata.youtube_url || metadata.embed_url)
      || ["video", "webinar", "recording"].some((value) => categoryText.includes(value));
  }
  return Boolean(metadata.download_url || metadata.file_url)
    && ["ebook", "e-book", "book", "guide", "document", "report", "form", "pdf", "download"].some((value) => categoryText.includes(value));
}

export function videoEmbedUrl(value: unknown): string {
  const safe = safeResourceUrl(value);
  if (!safe || safe.startsWith("/")) return "";
  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) : "";
    }
    if (host === "youtube.com" || host === "www.youtube.com" || host === "m.youtube.com") {
      const id = parsed.searchParams.get("v")
        || parsed.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]+)/)?.[1];
      return id ? "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) : "";
    }
    if (host === "vimeo.com" || host === "www.vimeo.com") {
      const id = parsed.pathname.split("/").filter(Boolean).pop();
      return id && /^\d+$/.test(id) ? "https://player.vimeo.com/video/" + id : "";
    }
    return "";
  } catch {
    return "";
  }
}
