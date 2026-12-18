export function ZariMark({ className = 'size-9' }: { className?: string }) {
    return (
        <svg viewBox="0 0 64 52" className={className} fill="none" aria-hidden="true">
            <path
                d="M6 14.5c1.5 15.5 12.5 25 26 25s24.5-9.5 26-25"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
            />
            <circle cx="6" cy="14.5" r="2.35" fill="currentColor" />
            <circle cx="58" cy="14.5" r="2.35" fill="currentColor" />
            <path d="M32 39.2v3.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M32 42.2c4.6 2.6 6.6 7.4 0 14.6-6.6-7.2-4.6-12 0-14.6Z" fill="currentColor" />
            <path d="M30.2 47.2c.7 2.2 1.1 4 .5 6.2" stroke="white" strokeWidth="0.9" strokeLinecap="round" />
        </svg>
    );
}
