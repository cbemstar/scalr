/** Shown the moment a link is pressed, while the page reads its records. */
export default function Loading() {
  return (
    <div className="ad-page" role="status">
      <span className="sr-only">Loading</span>
      <div className="ad-skel h-10 w-56 max-w-full" />
      <div className="ad-skel h-24" />
      <div className="ad-skel h-96" />
    </div>
  )
}
