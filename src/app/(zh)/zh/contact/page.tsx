import { ContactPage, contactMetadata } from "@/components/sites/yield/pages/ContactPage";

export const metadata = contactMetadata("zh");

export default function Page() {
  return <ContactPage lang="zh" />;
}
