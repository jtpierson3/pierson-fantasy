export default function PitchMarkings() {
    return (
        <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 400 500"
            preserveAspectRatio="none"
        >
            <g className="stroke-pitch-content/20" fill="none" strokeWidth="1">
                <line x1="0" y1="250" x2="400" y2="250" />
                <circle cx="200" cy="250" r="50" />
                <rect x="100" y="20" width="200" height="100" />
                <rect x="150" y="20" width="100" height="40" />
            </g>
            <rect x="10" y="10" width="380" height="480" fill="none" className="stroke-pitch-content/30" strokeWidth="1" />
        </svg>
    )
}
