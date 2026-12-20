import { EpisodesPage, episodesMetadata } from "@/components/sites/yield/pages/EpisodesPage";

export const metadata = episodesMetadata("zh");

export default function Page() {
  return <EpisodesPage lang="zh" />;
}
