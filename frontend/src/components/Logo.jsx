// Logo CabiMed : croix médicale + ligne de battement cardiaque (SVG animé en CSS)
const Logo = ({ size = 38, light = false }) => (
  <div className={`logo ${light ? 'light' : ''}`}>
    <svg className="logo-icon" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="logoGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#logoGradient)" />
      <path d="M26 14h12v12h12v12H38v12H26V38H14V26h12z" fill="#fff" opacity=".95" />
      <path
        d="M10 33h12l4-7 5 13 4-9 3 3h16"
        fill="none"
        stroke="#f43f5e"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <span className="logo-text">
      Cabi<span>Med</span>
    </span>
  </div>
);

export default Logo;
