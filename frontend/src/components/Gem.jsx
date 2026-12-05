export default function Gem({ className = 'gem' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gemg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9edf2" />
          <stop offset="0.5" stopColor="#b9c2cc" />
          <stop offset="1" stopColor="#8a97a6" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="34" r="16" fill="none" stroke="url(#gemg)" strokeWidth="5" />
      <path d="M24 18 L32 6 L40 18 Z" fill="url(#gemg)" />
    </svg>
  )
}
