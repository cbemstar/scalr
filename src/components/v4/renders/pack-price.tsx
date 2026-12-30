/** A pack's price. "From" is set small, so "From NZ$5,500" stays on one line in a narrow card. */
export function PackPrice({ price }: { price: string }) {
  const from = price.startsWith("From ")
  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      {from ? <span className="sk-body-l">From </span> : null}
      <span className="sk-stat">{from ? price.slice(5) : price}</span>
    </span>
  )
}
