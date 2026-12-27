// 골짜기 모양의 비용 함수와 그 위를 내려가는 점. 색은 자매 사이트와 같은 indigo, cyan 그라디언트다.
const Logo = ({size = 26, id}: {size?: number; id: string}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <defs>
            <linearGradient id={id} x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1"/><stop offset="1" stopColor="#06b6d4"/>
            </linearGradient>
        </defs>
        <path d="M3 4C5 24 19 24 21 4" stroke={`url(#${id})`} strokeWidth="2" strokeLinecap="round"/>
        <path d="M5.8 11.5 12 19" stroke={`url(#${id})`} strokeWidth="1.4" strokeDasharray="2 2"/>
        <g fill={`url(#${id})`}><circle cx="5" cy="10.5" r="2.2"/><circle cx="12" cy="19" r="2.8"/></g>
    </svg>
)

export default Logo
