import React, { useEffect, useRef, useState } from 'react';

declare global {
    interface Window {
        onYouTubeIframeAPIReady?: () => void;
        YT?: any;
    }
}

interface CozyPlaylistProps {
    videoId?: string;
}

export const CozyPlaylist: React.FC<CozyPlaylistProps> = ({ videoId = 'Q6Aq8Iz5fXw' }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [hasError, setHasError] = useState(false);
    const playerRef = useRef<any>(null);
    const containerId = useRef(`yt-player-${Math.random().toString(36).substring(2, 9)}`);

    useEffect(() => {
        let isMounted = true;

        const initPlayer = () => {
            if (!window.YT || !window.YT.Player) return;
            const targetElement = document.getElementById(containerId.current);
            if (!targetElement) return;

            try {
                playerRef.current = new window.YT.Player(containerId.current, {
                    // Give nominal dimensions so the browser decodes audio/video
                    width: '200',
                    height: '200',
                    videoId,
                    playerVars: {
                        autoplay: 0,
                        controls: 0,
                        disablekb: 1,
                        fs: 0,
                        loop: 1,
                        playlist: videoId,
                        modestbranding: 1,
                        rel: 0,
                        origin: window.location.origin // Critical for API handshake
                    },
                    events: {
                        onReady: () => {
                            if (isMounted) setIsReady(true);
                        },
                        onStateChange: (event: any) => {
                            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
                            if (isMounted) {
                                setIsPlaying(event.data === 1);
                            }
                        },
                        onError: (e: any) => {
                            console.error('YouTube Player Error:', e.data);
                            if (isMounted) setHasError(true);
                        }
                    }
                });
            } catch (err) {
                console.error('Failed to initialize YouTube Player:', err);
                if (isMounted) setHasError(true);
            }
        };

        if (window.YT && window.YT.Player) {
            initPlayer();
        } else {
            if (!document.getElementById('yt-iframe-api-script')) {
                const tag = document.createElement('script');
                tag.id = 'yt-iframe-api-script';
                tag.src = 'https://www.youtube.com/iframe_api';
                document.body.appendChild(tag);
            }

            const existingCallback = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                if (existingCallback) existingCallback();
                initPlayer();
            };
        }

        return () => {
            isMounted = false;
            if (playerRef.current?.destroy) {
                playerRef.current.destroy();
            }
        };
    }, [videoId]);

    const togglePlay = () => {
        if (!playerRef.current || !isReady) return;
        if (isPlaying) {
            playerRef.current.pauseVideo();
        } else {
            playerRef.current.playVideo();
        }
    };

    if (hasError) {
        return null;
    }

    return (
        <div style={{ display: 'inline-flex', alignItems: 'center' }}>
            {/* Kept at real dimensions but sent far off-screen */}
            <div
                style={{
                    position: 'fixed',
                    top: '-9999px',
                    left: '-9999px',
                    width: '200px',
                    height: '200px',
                    visibility: 'hidden'
                }}
            >
                <div id={containerId.current} />
            </div>

            <button
                type="button"
                onClick={togglePlay}
                disabled={!isReady}
                className="thankful-toggle-btn"
                title={isPlaying ? 'Pause reading ambience' : 'Play reading ambience'}
                style={{
                    background: isPlaying ? 'linear-gradient(135deg, #d97706, #9f1239)' : 'var(--card-bg, rgba(255,255,255,0.06))',
                    borderColor: isPlaying ? '#f59e0b' : 'var(--border-color)',
                    color: isPlaying ? '#ffffff' : 'var(--text-primary)',
                    cursor: isReady ? 'pointer' : 'wait',
                    opacity: isReady ? 1 : 0.65,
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