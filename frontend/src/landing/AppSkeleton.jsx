// Shown while the app screen loads; shaped like the real sidebar and map layout.
export default function AppSkeleton() {
  return (
    <div className="app-skeleton" role="status" aria-label="Loading the app">
      <div className="app-skeleton-side">
        <span className="skeleton skeleton-title" />
        <span className="skeleton skeleton-field" />
        <span className="skeleton skeleton-field" />
        <span className="skeleton skeleton-button" />
      </div>
      <div className="skeleton app-skeleton-map" />
    </div>
  )
}
