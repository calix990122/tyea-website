import { SchoolsPage, schoolsMetadata } from "@/components/sites/yield/pages/SchoolsPage";

export const metadata = schoolsMetadata("zh");

export default function Page() {
  return <SchoolsPage lang="zh" />;
}
