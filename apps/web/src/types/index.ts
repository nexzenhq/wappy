import type icons from "~/lib/data/icons.json";

/** A Solar icon from src/lib/data/icons.json, rendered by Icon.astro. */
export type TIconName = keyof typeof icons;

export type TLink = {
  label: string;
  href: string;
  external?: boolean;
};

type Author = {
  name: string;
  url: string;
};
type TRobots = { index: boolean; follow: boolean };
type MetadataColor = {
  light: string;
  dark: string;
};
// site data types
export type TSiteData = {
  name: string;
  shortName: string;
  publisher: string;
  baseUrl: string;
  description: string;
  ogImage: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  metadata_color: MetadataColor;
  author: Author;
  keywords: string[];
  robotsDefault: TRobots;
};

export type TtwitterMetaData = {
  card: "summary_large_image" | "summary" | "app" | "player";
  title: string;
  description: string;
  image: string;
  creator: string;
};
type TIconDescriptor = {
  url: string;
  type?: string;
  sizes?: string;
};

export type TMetadataIcons = {
  icon: TIconDescriptor[];
  shortcut: string;
  apple: TIconDescriptor[];
};

export type MetadataProps = {
  url?: string | URL;
  title?: string;
  description?: string;
  robots?: TRobots;
  ogTitle?: string;
  ogImage?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  keywords?: string[];
  author?: Author;
  metadataColor?: MetadataColor;
  metadataIcons?: TMetadataIcons;
  titleSuffix?: boolean;
};
