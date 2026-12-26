export default function BrandMark({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M18 46C18 30 46 34 46 18" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <circle cx="18" cy="46" r="6" fill="#EA4335" />
      <circle cx="46" cy="18" r="6" fill="#4285F4" />
    </svg>
  )
}
