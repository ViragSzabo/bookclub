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

const GRATITUDE_MESSAGES = [
    '🍂 Thankful for every page we turned together!',
    '☕ Grateful for cozy coffee chats and great books.',
    '📚 Thank you for being part of this book club!',
    '🧡 Grateful for stories that made us think and feel.',
    '🕯️ Here’s to warm blankets and good reads this November.'
];

export const ThankfulEffects: React.FC = () => {
    const [particles, setParticles] = useState<Particle[]>([]);
    const [toast, setToast] = useState<string | null>(null);

    const triggerGratitude = (e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const startX = rect.left + rect.width / 2;
        const startY = rect.top;
        const emojis = ['🍂', '🍁', '🧡', '☕', '🥧', '🌰', '📚', '✨'];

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
        setToast(GRATITUDE_MESSAGES[Math.floor(Math.random() * GRATITUDE_MESSAGES.length)]);

        setTimeout(() => {
            setParticles(prev => prev.filter(p => !newParticles.some(np => np.id === p.id)));
        }, 1700);

        setTimeout(() => setToast(null), 3500);
    };

    return (
        <>
            <div className="leaves-container" aria-hidden="true">
                {['🍂', '🍁', '🍂', '🍁', '🍂', '🍁'].map((leaf, i) => (
                    <span key={i} className="falling-leaf">{leaf}</span>
                ))}
            </div>

            <button
                className="gratitude-btn"
                onClick={triggerGratitude}
                title="Share some gratitude!"
                type="button"
            >
                <span>🧡 Give Thanks</span>
            </button>

            {toast && <div className="thankful-toast" role="status">{toast}</div>}

            {particles.map(p => (
                <span
                    key={p.id}
                    className="gratitude-particle"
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

export default ThankfulEffects;