import { ContactPage, contactMetadata } from "@/components/sites/yield/pages/ContactPage";

export const metadata = contactMetadata("en");

export default function Page() {
  return <ContactPage lang="en" />;
}
