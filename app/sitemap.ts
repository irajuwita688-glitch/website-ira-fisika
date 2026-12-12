import type { MetadataRoute } from "next";
import { getPublishedMaterials } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

const BASE_URL = SITE_URL;

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const materials = await getPublishedMaterials();
  const lastModified = new Date();

  return [
    {
      url: BASE_URL,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/materi`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/simulasi`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...materials.map((material) => ({
      url: `${BASE_URL}/materi/${material.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}
