/**
 * Text for an uppercase label (y-label) that may name 8.bit.money: the name
 * keeps its own lower case, so the label reads "FOLLOW 8.bit.money", not
 * "FOLLOW 8.BIT.MONEY". Only the look changes; the text is as written.
 */
export function BrandCase({ text }: { text: string }) {
  return (
    <>
      {text.split(/(8\.bit\.money)/).map((part, i) =>
        i % 2 ? (
          <span key={i} className="normal-case">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
