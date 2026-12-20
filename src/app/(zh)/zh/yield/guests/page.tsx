import { GuestsPage, guestsMetadata } from "@/components/sites/yield/pages/GuestsPage";

export const metadata = guestsMetadata("zh");

export default function Page() {
  return <GuestsPage lang="zh" />;
}
