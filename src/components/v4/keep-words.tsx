/**
 * Keeps hyphenated words in one piece when a heading wraps, so "Founder-led" moves to the next
 * line whole instead of splitting after the hyphen. Long compounds can still split.
 */
export function keepWords(text: string): React.ReactNode {
  const parts = text.split(/([\p{L}\d]+(?:-[\p{L}\d]+)+)/u)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 && part.length <= 14 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    )
  )
}
