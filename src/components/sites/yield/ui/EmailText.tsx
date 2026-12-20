/**
 * An email address that may wrap after the "@" (and nowhere else) when a
 * card is narrow, e.g. the 19px bold line on a terracotta card at 1024px.
 * The <wbr> is aria-hidden: Chrome otherwise puts a space in the link's
 * accessible name ("name@ example.com"). Copying the text is unaffected.
 * ContactText shows it once site.json has an address.
 */
export function EmailText({ email }: { email: string }) {
  const at = email.indexOf("@");
  if (at < 0) return email;
  return (
    <>
      {email.slice(0, at + 1)}
      <wbr aria-hidden="true" />
      {email.slice(at + 1)}
    </>
  );
}
