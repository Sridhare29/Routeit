import { lazy, Suspense } from 'react'
import AppSkeleton from './AppSkeleton'

// The app screen and its stylesheet load only when /app is opened.
const App = lazy(() => import('../App.jsx'))

export default function AppRoute() {
  return (
    <Suspense fallback={<AppSkeleton />}>
      <App />
    </Suspense>
  )
}
