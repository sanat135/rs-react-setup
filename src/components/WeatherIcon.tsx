interface WeatherIconProps {
  code: number;
}

function getWeatherType(code: number) {
  if (code === 0 || code === 1) return 'Clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Cloudy';
  if ([45, 48].includes(code)) return 'Fog';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Rain';

  return 'Unknown';
}

function SunIcon({ centered }: { centered: boolean }) {
  return (
    <g transform={centered ? 'translate(15 15)' : undefined}>
      <circle cx="35" cy="35" r="20" fill="#FFD60A" />
      <path
        d="M35 5V10 M35 60V65 M5 35H10 M60 35H65
        M14 14L18 18 M52 52L56 56
        M14 56L18 52 M52 18L56 14"
        stroke="#FFD60A"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
  );
}

function CloudIcon() {
  return <path d="M25 65C5 65 5 39 25 37C30 12 70 12 75 37C98 37 98 65 75 65Z" fill="#E5EAF3" />;
}

function RainIcon() {
  return (
    <path
      d="M35 73L30 85 M50 73L45 85 M65 73L60 85"
      stroke="#64D2FF"
      strokeWidth="5"
      strokeLinecap="round"
    />
  );
}

function SnowIcon() {
  return (
    <g fill="#FFFFFF">
      <circle cx="30" cy="78" r="4" />
      <circle cx="50" cy="88" r="4" />
      <circle cx="70" cy="78" r="4" />
    </g>
  );
}

function ThunderIcon() {
  return <path d="M51 52L37 75H49L43 94L65 67H53L61 52Z" fill="#FFD60A" />;
}

function FogIcon() {
  return <path d="M20 75H80 M30 85H70" stroke="#BCCBDE" strokeWidth="5" strokeLinecap="round" />;
}

export function WeatherIcon({ code }: WeatherIconProps) {
  const type = getWeatherType(code);

  return (
    <div className="weather-icon">
      <svg width="120" height="120" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        {(type === 'Clear' || type === 'Partly cloudy') && <SunIcon centered={type === 'Clear'} />}

        {type !== 'Clear' && type !== 'Unknown' && <CloudIcon />}

        {type === 'Rain' && <RainIcon />}

        {type === 'Snow' && <SnowIcon />}

        {type === 'Thunderstorm' && <ThunderIcon />}

        {type === 'Fog' && <FogIcon />}
      </svg>

      <p>{type}</p>
    </div>
  );
}
