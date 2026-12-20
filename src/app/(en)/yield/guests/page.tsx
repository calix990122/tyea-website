import { GuestsPage, guestsMetadata } from "@/components/sites/yield/pages/GuestsPage";

export const metadata = guestsMetadata("en");

export default function Page() {
  return <GuestsPage lang="en" />;
}
