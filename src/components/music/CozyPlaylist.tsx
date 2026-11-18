import React, { useRef, useState, useEffect } from 'react';

export const CozyPlaylist: React.FC = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = 0.2; // Set the volume to 20%
        }
    }, []);

    const togglePlay = () => {
        if (!audioRef.current) return;
        
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        
        setIsPlaying(!isPlaying);
    };

    return (
        <div style={{ display: 'inline-flex', alignItems: 'center' }}>
            <audio ref={audioRef}  src="/winter-playlist.mp3" loop />
            <button
                type="button"
                onClick={togglePlay}
                className="thankful-toggle-btn"
                title={isPlaying ? 'Pause reading ambience' : 'Play reading ambience'}
                style={{
                    background: isPlaying ? 'linear-gradient(135deg, #d97706, #9f1239)' : 'var(--card-bg, rgba(255,255,255,0.06))',
                    borderColor: isPlaying ? '#f59e0b' : 'var(--border-color)',
                    color: isPlaying ? '#ffffff' : 'var(--text-primary)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem'
                }}
            >
                <span>{isPlaying ? '⏸️' : '☕'}</span>
                <span>{isPlaying ? 'Pause Ambience' : 'Play Ambience'}</span>
                {isPlaying && <span style={{ marginLeft: '2px', animation: 'pulse 1.5s infinite' }}>♫</span>}
            </button>
        </div>
    );
};

export default CozyPlaylist;