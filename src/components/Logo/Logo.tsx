type LogoProps = {
  className?: string;
};

/** DevSampaio brand: neutral "</>" mark + wordmark. Same shape as /public/favicon.svg. */
const Logo = ({ className = '' }: LogoProps) => (
  <span className={`logo ${className}`}>
    <svg className='logoMark' viewBox='0 0 64 64' aria-hidden='true'>
      <rect width='64' height='64' rx='14' fill='currentColor' />
      <g fill='none' stroke='#FCFBF8' strokeWidth='4.5' strokeLinecap='round' strokeLinejoin='round'>
        <polyline points='22,23 13,32 22,41' />
        <line x1='35.5' y1='19' x2='28.5' y2='45' />
        <polyline points='42,23 51,32 42,41' />
      </g>
    </svg>
    <span className='logoText'>devsampaio</span>
  </span>
);

export default Logo;
