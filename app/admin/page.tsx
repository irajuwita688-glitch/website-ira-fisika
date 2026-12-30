import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { getAdminDashboardData } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description:
    "Kelola materi, artikel, dan statistik pengunjung Ruang Belajar Suhu & Kalor.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const data = await getAdminDashboardData();

  return (
    <AdminDashboard
      initialMaterials={data.materials}
      initialArticles={data.articles}
      supabaseReady={data.supabaseReady}
      userEmail={data.userEmail}
    />
  );
}
