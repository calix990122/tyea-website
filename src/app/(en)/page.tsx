import { HomePage, homeMetadata } from "@/components/sites/yield/pages/HomePage";

export const metadata = homeMetadata("en");

export default function Page() {
  return <HomePage lang="en" />;
}
