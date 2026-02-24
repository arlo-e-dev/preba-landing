export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="13" fill="#0D1B3E"/>
      {/* P letterform */}
      <text x="10" y="35" fontSize="26" fontWeight="900" fill="white" fontFamily="Inter, sans-serif">P</text>
      {/* Key dot accent */}
      <circle cx="37" cy="13" r="5" fill="#00BFA5"/>
      <line x1="37" y1="18" x2="37" y2="26" stroke="#00BFA5" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="34.5" y1="22" x2="37" y2="22" stroke="#00BFA5" strokeWidth="2" strokeLinecap="round"/>
      <line x1="34.5" y1="25" x2="37" y2="25" stroke="#00BFA5" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}
