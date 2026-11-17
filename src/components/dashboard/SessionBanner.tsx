import React, { useMemo } from 'react';

// 15 December 2026, 18:30 – 20:30 CET
const SESSION_START = new Date('2026-12-15T18:30:00+01:00');
const SESSION_END = new Date('2026-12-15T20:30:00+01:00');

function getDaysRemaining(targetDate: Date): { days: number; isToday: boolean; isPast: boolean } {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return {
        days: diffDays,
        isToday: diffDays === 0,
        isPast: diffDays < 0
    };
}

function createGoogleCalendarUrl(title: string, start: Date, end: Date, details: string, location: string) {
    const formatTime = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: title,
        dates: `${formatTime(start)}/${formatTime(end)}`,
        details,
        location
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

interface SessionBannerProps {
    thankfulMode: boolean;
}

export const SessionBanner: React.FC<SessionBannerProps> = ({ thankfulMode }) => {
    const countdown = useMemo(() => getDaysRemaining(SESSION_START), []);
    const gCalUrl = useMemo(() => createGoogleCalendarUrl(
        'Thankful Book Club Session 🍂',
        SESSION_START,
        SESSION_END,
        'Monthly book club gathering, catch-ups, and voting discussion!',
        'Douwe Egberts Café, Zwolle Centrum'
    ), []);

    let statusBadgeText = `${countdown.days} days to go`;
    if (countdown.isToday) statusBadgeText = "🎉 Today at 18:30!";
    else if (countdown.isPast) statusBadgeText = "Concluded";

    return (
        <div
            className={thankfulMode ? 'thankful-banner' : undefined}
            style={{
                background: thankfulMode ? undefined : 'linear-gradient(90deg, var(--accent), var(--success))',
                padding: '0.65rem 1rem',
                fontWeight: 600,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                fontSize: '0.92rem'
            }}
        >
            <span style={{ fontSize: '1.25rem' }}>{thankfulMode ? '🍁' : '📍'}</span>
            <span>
                {thankfulMode ? 'Magical December Session: ' : 'Next Session: '}
                {SESSION_START.getDate()} {SESSION_START.toLocaleString('default', { month: 'long'})} at {SESSION_START.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} -{' '}
                <a
                    href="https://maps.google.com/?q=Douwe+Egberts+Zwolle"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: 'underline', color: 'inherit' }}
                    title="Plan your way to the venue"
                >
                    Douwe Egberts, Zwolle Centrum
                </a>
            </span>

            <span style={{
                background: 'rgba(0,0,0,0.25)',
                padding: '2px 9px',
                borderRadius: '12px',
                fontSize: '0.8rem',
                border: '1px solid rgba(255,255,255,0.25)'
            }}>
                {statusBadgeText}
            </span>

            {!countdown.isPast && (
                <a
                    href={gCalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        background: '#ffffff',
                        color: '#9a3412',
                        padding: '3px 10px',
                        borderRadius: '14px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                    }}
                >
                    📅 + Add to Calendar
                </a>
            )}
        </div>
    );
};

export default SessionBanner;