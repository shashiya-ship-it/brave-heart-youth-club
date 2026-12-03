export type GalleryAlbum = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  visibility: "public" | "members";
  created_at: string;
  photos: GalleryPhoto[];
  coverImage: string;
};

export type GalleryPhoto = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  image_path: string;
  visibility: "public" | "members";
  created_at: string;
  imageUrl: string;
};

export const galleryCategories = [
  "Club Activities",
  "Community Events",
  "Sports & Recreation",
  "Social Services",
  "Youth Programmes",
  "Special Moments",
];