import React, { useState } from 'react';

interface Particle {
    id: number;
    x: number;
    y: number;
    tx: number;
    ty: number;
    rot: number;
    emoji: string;
}

const CHEER_MESSAGES = [
    '🎄 Wishing you a season full of lovely stories!',
    '✨ May your holidays be merry and your reading pile tall.',
    '📚 The coziest time of year is even better with a good book.',
    '❄️ Sending a little winter magic your way!',
    '☕ Here’s to warm drinks, good friends, and great reads.'
];

export const ChristmasEffects: React.FC = () => {
    const [particles, setParticles] = useState<Particle[]>([]);
    const [toast, setToast] = useState<string | null>(null);

    const spreadCheer = (e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const startX = rect.left + rect.width / 2;
        const startY = rect.top;
        const emojis = ['❄️', '✨', '🎄', '🎁', '⭐', '📚', '🔔', '☕'];

        const newParticles: Particle[] = Array.from({ length: 18 }).map((_, i) => {
            const dist = 90 + Math.random() * 140;
            return {
                id: Date.now() + i + Math.random(),
                x: startX,
                y: startY,
                tx: (Math.random() - 0.5) * 260,
                ty: -dist,
                rot: (Math.random() - 0.5) * 720,
                emoji: emojis[Math.floor(Math.random() * emojis.length)]
            };
        });

        setParticles(prev => [...prev, ...newParticles]);
        setToast(CHEER_MESSAGES[Math.floor(Math.random() * CHEER_MESSAGES.length)]);

        setTimeout(() => {
            setParticles(prev => prev.filter(p => !newParticles.some(np => np.id === p.id)));
        }, 1700);

        setTimeout(() => setToast(null), 3500);
    };

    return (
        <>
            <div className="snow-container" aria-hidden="true">
                {['❄', '❅', '❄', '❆', '❄', '❅'].map((snowflake, i) => (
                    <span key={i} className="falling-snowflake">{snowflake}</span>
                ))}
            </div>

            <button
                className="christmas-cheer-btn"
                onClick={spreadCheer}
                title="Share some Christmas cheer!"
                type="button"
            >
                <span>✨ Spread Cheer</span>
            </button>

            {toast && <div className="christmas-toast" role="status">{toast}</div>}

            {particles.map(p => (
                <span
                    key={p.id}
                    className="christmas-particle"
                    style={{
                        left: p.x,
                        top: p.y,
                        '--tx': `${p.tx}px`,
                        '--ty': `${p.ty}px`,
                        '--rot': `${p.rot}deg`
                    } as React.CSSProperties}
                >
                    {p.emoji}
                </span>
            ))}
        </>
    );
};

export default ChristmasEffects;
