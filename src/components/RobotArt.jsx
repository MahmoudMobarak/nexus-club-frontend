/**
 * Hero artwork for the About page: the club robot.
 * Pass `src` for the real image (default /media/mascot.png). With no src the
 * drawing below is used.
 */
export default function RobotArt({ src = '', alt = '', className = '' }) {
  const resolved =
    src && src.startsWith('/') && !src.startsWith('//')
      ? `${import.meta.env.BASE_URL}${src.slice(1)}`
      : src
  if (resolved) {
    return <img src={resolved} alt={alt} className={className} loading="lazy" decoding="async" />
  }

  return (
    <svg
      viewBox="0 0 240 240"
      role="img"
      aria-label={alt || 'Nexus Club robot'}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="nexus-robot-visor" x1="84" y1="98" x2="156" y2="132">
          <stop stopColor="#0A192F" />
          <stop offset="1" stopColor="#112240" />
        </linearGradient>
        <linearGradient id="nexus-robot-body" x1="64" y1="74" x2="176" y2="176">
          <stop stopColor="#112240" />
          <stop offset="1" stopColor="#0A192F" />
        </linearGradient>
      </defs>

      <circle cx="120" cy="120" r="104" stroke="#38BDF8" strokeOpacity="0.22" />
      <circle cx="120" cy="120" r="86" stroke="#38BDF8" strokeOpacity="0.16" strokeDasharray="5 9" />

      {/* antenna */}
      <path d="M120 74V52" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="120" cy="46" r="7" fill="#F59E0B" />

      {/* head and body */}
      <rect
        x="58"
        y="74"
        width="124"
        height="104"
        rx="34"
        fill="url(#nexus-robot-body)"
        stroke="#38BDF8"
        strokeWidth="2.5"
      />

      {/* visor */}
      <rect
        x="80"
        y="98"
        width="80"
        height="40"
        rx="20"
        fill="url(#nexus-robot-visor)"
        stroke="#38BDF8"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <circle cx="102" cy="118" r="6.5" fill="#38BDF8" />
      <circle cx="138" cy="118" r="6.5" fill="#38BDF8" />
      <path d="M102 118h36" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1.5" />

      {/* smile and chest mark */}
      <path d="M104 150h32" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M120 136v-6m0 30v-6"
        stroke="#38BDF8"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* arms */}
      <path d="M58 128H40v22" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M182 128h18v22" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="40" cy="156" r="5" fill="#38BDF8" fillOpacity="0.7" />
      <circle cx="200" cy="156" r="5" fill="#38BDF8" fillOpacity="0.7" />

      {/* base glow */}
      <ellipse cx="120" cy="200" rx="52" ry="7" fill="#38BDF8" fillOpacity="0.12" />
    </svg>
  )
}
