import { EpisodePage, episodeMetadata, episodeStaticParams } from "@/components/sites/yield/pages/EpisodePage";

export const dynamicParams = false;

export function generateStaticParams() {
  return episodeStaticParams();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return episodeMetadata("zh", slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <EpisodePage lang="zh" slug={slug} />;
}
