import { SchoolsPage, schoolsMetadata } from "@/components/sites/yield/pages/SchoolsPage";

export const metadata = schoolsMetadata("en");

export default function Page() {
  return <SchoolsPage lang="en" />;
}
