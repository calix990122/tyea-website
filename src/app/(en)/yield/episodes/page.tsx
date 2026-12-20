import { EpisodesPage, episodesMetadata } from "@/components/sites/yield/pages/EpisodesPage";

export const metadata = episodesMetadata("en");

export default function Page() {
  return <EpisodesPage lang="en" />;
}
