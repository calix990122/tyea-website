import { HomePage, homeMetadata } from "@/components/sites/yield/pages/HomePage";

export const metadata = homeMetadata("zh");

export default function Page() {
  return <HomePage lang="zh" />;
}
