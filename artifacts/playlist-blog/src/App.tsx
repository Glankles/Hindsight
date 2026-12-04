import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { ArrowLeft, ArrowRight, AudioLines, Check, Headphones, Menu, Pause, Play, RotateCcw, X } from 'lucide-react';
import { tracks } from '@/data/tracks';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();
type Mode = 'guided' | 'explore';

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

function Home() {
  const [mode, setMode] = useState<Mode>('guided');
  const [activeIndex, setActiveIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioError, setAudioError] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const armPointerRef = useRef<{ pointerId: number; startX: number; moved: boolean } | null>(null);
  const ignoreArmClickRef = useRef(false);
  const currentTrack = tracks[activeIndex];
  const theme = currentTrack.theme;
  const tonearmAngle = duration > 0 ? (currentTime / duration) * 18 : 0;
  const pageStyle = {
    '--album-gradient-start': theme.gradientStart,
    '--album-gradient-end': theme.gradientEnd,
    '--album-accent-color': theme.accentColor,
    '--album-text-color': theme.textColor,
    '--album-surface-color': theme.surfaceColor,
  } as CSSProperties;

  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError('');
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.load();
    }
  }, [activeIndex]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const beginGuided = (index: number) => {
    setActiveIndex(index);
    setMode('guided');
    setStarted(true);
  };
  const selectExploreTrack = (index: number) => {
    setActiveIndex(index);
    setMode('explore');
    setStarted(true);
    setDrawerOpen(false);
  };
  const togglePlayback = async () => {
    if (!currentTrack.audioUrl) {
      setAudioError('No direct audio file is attached to this demonstration track.');
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        setAudioError('');
      } catch {
        setAudioError('This audio file could not be played. Check the direct file URL and try again.');
      }
    } else audio.pause();
  };
  const seekTo = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const nextTime = Math.max(0, Math.min(audio.duration, value));
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };
  const advance = () => setActiveIndex((index) => Math.min(index + 1, tracks.length - 1));
  const goBack = () => setActiveIndex((index) => Math.max(index - 1, 0));
  const handleDrop = (event: import('react').DragEvent<HTMLElement>) => {
    event.preventDefault();
    const index = Number(event.dataTransfer.getData('text/track-index'));
    if (Number.isInteger(index) && index >= 0 && index < tracks.length) beginGuided(index);
  };
  const seekFromPointer = (event: import('react').PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    seekTo(fraction * duration);
  };
  const handleArmPointerDown = (event: import('react').PointerEvent<HTMLButtonElement>) => {
    armPointerRef.current = { pointerId: event.pointerId, startX: event.clientX, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handleArmPointerMove = (event: import('react').PointerEvent<HTMLButtonElement>) => {
    const gesture = armPointerRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    if (!gesture.moved && Math.abs(event.clientX - gesture.startX) < 4) return;
    gesture.moved = true;
    if (duration > 0) seekFromPointer(event);
  };
  const handleArmPointerUp = (event: import('react').PointerEvent<HTMLButtonElement>) => {
    const gesture = armPointerRef.current;
    if (gesture?.pointerId === event.pointerId && gesture.moved) {
      ignoreArmClickRef.current = true;
      window.setTimeout(() => {
        ignoreArmClickRef.current = false;
      }, 0);
    }
    armPointerRef.current = null;
  };
  const handleArmClick = () => {
    if (ignoreArmClickRef.current) {
      ignoreArmClickRef.current = false;
      return;
    }
    void togglePlayback();
  };

  return (
    <main className="journal-page" style={pageStyle} data-testid="page-music-journal">
      <header className="topbar">
        <div className="top-left">
          <button className="menu-button" onClick={() => setDrawerOpen(true)} aria-label="Open playlist" aria-expanded={drawerOpen} data-testid="button-open-playlist"><Menu size={18} /></button>
          <div className="wordmark" data-testid="text-journal-name"><span className="wordmark-mark"><AudioLines size={14} /></span><span>between the tracks</span></div>
        </div>
        <div className="top-note">A private listening letter · one listener</div>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.button className="drawer-shade" aria-label="Close playlist" onClick={() => setDrawerOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-testid="button-close-playlist-shade" />
            <motion.aside className="drawer" aria-label="Playlist drawer" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ duration: .28, ease: [0.22, 1, .36, 1] }} data-testid="drawer-playlist">
              <div className="drawer-head"><h2 className="drawer-title">The playlist</h2><button className="drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close playlist" data-testid="button-close-playlist"><X size={17} /></button></div>
              <p className="drawer-subtitle">Choose any song to wander through the letter. Your place in the sequence stays yours.</p>
              <div className="drawer-list">
                  {tracks.map((track, index) => (
                  <button key={track.id} className={`drawer-track ${activeIndex === index ? 'current' : ''}`} onClick={() => selectExploreTrack(index)} aria-current={activeIndex === index ? 'true' : undefined} data-testid={`button-drawer-track-${track.id}`}>
                    <span className="drawer-number">{String(index + 1).padStart(2, '0')}</span><span><strong>{track.title}</strong><small>{track.artist}</small></span>{activeIndex === index && <AudioLines size={15} />}
                  </button>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="page-wrap">
        {!started && (
          <section className="opening" aria-labelledby="opening-title" data-testid="section-listening-intro">
            <div className="opening-copy">
              <div className="eyebrow">A little collection, in order</div>
              <h1 id="opening-title">Read between<br /><em>the tracks.</em></h1>
              <p>A song, a thought, and a little space to listen. Start wherever the needle finds you.</p>
              <div className="opening-help">DRAG A RECORD TO THE PLAYER — OR CHOOSE ONE BELOW</div>
            </div>
            <div className="opening-art" aria-label="Animated flower, record player, and records">
              <pre className="flower" aria-label="Spinning ASCII flower" data-testid="animation-ascii-flower">{`   .-.
  (   )
 .-'_'-.
  '-.-'
   /|\\
   \`|'
  \\ | /
   \\|/
    *`}</pre>
              <div className="opening-table" onDragOver={(event) => event.preventDefault()} onDrop={handleDrop} data-testid="drop-target-turntable">
                <div className="record-disc"><span className="disc-label">SIDE<br />A</span></div>
                <div className="tonearm"><span className="arm-base" /><span className="arm-bar" /><span className="arm-head" /></div>
                <span className="opening-caption">A place to begin · drop a record here</span>
              </div>
              <div className="record-stack" aria-label="Choose a record">
                {tracks.map((track, index) => (
                  <button key={track.id} className="stack-record" style={{ left: `${Math.min(index * 18, 54)}px`, bottom: `${Math.min((tracks.length - index - 1) * 2, 8)}px`, zIndex: index + 1, '--record-accent': track.theme.accentColor, ...(track.coverUrl ? { '--record-cover': `url("${track.coverUrl}")` } : {}) } as CSSProperties} draggable onDragStart={(event) => event.dataTransfer.setData('text/track-index', String(index))} onClick={() => beginGuided(index)} aria-label={`Start guided listening with ${track.title}`} title={`Start with ${track.title}`} data-number={String(index + 1).padStart(2, '0')} data-testid={`button-start-track-${track.id}`} />
                ))}
              </div>
            </div>
          </section>
        )}

        <AnimatePresence mode="wait">
          {started && (
            <motion.section className="layout" key={`${mode}-${currentTrack.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .3, ease: [0.22, 1, .36, 1] }} data-testid="section-listening-layout">
              <aside className="player-column" aria-label="Record player">
                <div className="player-heading"><span className="mono">Turntable · Side A</span><span className="mono">{String(activeIndex + 1).padStart(2, '0')} / {String(tracks.length).padStart(2, '0')}</span></div>
                <div className="turntable" onDragOver={(event) => event.preventDefault()} onDrop={handleDrop} data-testid={`player-track-${currentTrack.id}`}>
                  <div className="platter">
                    <button className={`record-disc ${playing ? 'spinning' : ''}`} onClick={togglePlayback} aria-label={playing ? `Pause ${currentTrack.title}` : `Play ${currentTrack.title}`} aria-pressed={playing} data-testid={`button-vinyl-${currentTrack.id}`}>
                      <span className="disc-label" style={currentTrack.coverUrl ? { backgroundImage: `url("${currentTrack.coverUrl}")` } : undefined}>{currentTrack.coverUrl ? '' : currentTrack.title}</span><span className="spindle" />
                    </button>
                  </div>
                  <div className={`tonearm ${playing ? 'playing' : ''}`} style={{ '--tonearm-angle': `${tonearmAngle}deg` } as CSSProperties} aria-hidden="true"><span className="arm-base" /><span className="arm-bar" /><span className="arm-head" /></div>
                  <button className="arm-control" onClick={handleArmClick} onPointerDown={handleArmPointerDown} onPointerMove={handleArmPointerMove} onPointerUp={handleArmPointerUp} onPointerCancel={handleArmPointerUp} aria-label="Click the tonearm to play or pause; drag it to seek" data-testid={`button-tonearm-${currentTrack.id}`} />
                  <div className="time-popup" aria-label={`Playback position ${formatTime(currentTime)} of ${duration ? formatTime(duration) : 'unknown duration'}`} data-testid={`text-audio-time-${currentTrack.id}`}>{formatTime(currentTime)} / {duration ? formatTime(duration) : '—:—'}</div>
                </div>
                <div className="player-controls">
                  <button className="play-button" onClick={togglePlayback} disabled={!currentTrack.audioUrl} aria-label={playing ? 'Pause audio' : 'Play audio'} data-testid={`button-play-pause-${currentTrack.id}`}>{playing ? <Pause size={14} /> : <Play size={14} />}{playing ? 'Pause record' : 'Play record'}</button>
                  <div className="time-control">
                    <input className="time-range" type="range" min={0} max={duration || 1} step={0.1} value={Math.min(currentTime, duration || 1)} onChange={(event) => seekTo(Number(event.target.value))} aria-label="Seek audio" disabled={!currentTrack.audioUrl || duration === 0} data-testid={`input-seek-${currentTrack.id}`} />
                  </div>
                </div>
                <div className="player-status" role="status" aria-live="polite" data-testid={`status-audio-${currentTrack.id}`}>
                  {audioError || (!currentTrack.audioUrl ? 'No audio file attached — this demo track is silent.' : playing ? 'Now playing from the original audio file.' : 'Ready when you are.')}
                </div>
                {currentTrack.audioUrl && <audio ref={audioRef} src={currentTrack.audioUrl} preload="metadata" onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} onDurationChange={(event) => setDuration(event.currentTarget.duration)} onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => { setPlaying(false); setAudioError('The audio file could not be loaded. Check its direct URL and format.'); }} data-testid={`audio-track-${currentTrack.id}`} />}
              </aside>

              <article className="track-writing" aria-live="polite">
                <div className="chapter-meta"><span>{mode === 'guided' ? `Guided · Chapter ${String(activeIndex + 1).padStart(2, '0')}` : `Explore · Track ${String(activeIndex + 1).padStart(2, '0')}`}</span><span className="chapter-rule" /><span>{mode === 'guided' ? 'In sequence' : 'At your own pace'}</span></div>
                <h2 className="song-title" data-testid={`text-track-title-${currentTrack.id}`}>{currentTrack.title}</h2>
                <p className="song-artist" data-testid={`text-track-artist-${currentTrack.id}`}>{currentTrack.artist}</p>
                <span className="demo-label">Replaceable demo note</span>
                <div className="paragraphs" data-testid={`text-track-note-${currentTrack.id}`}>
                  {currentTrack.paragraphs.map((paragraph, index) => <p className="paragraph" key={`${currentTrack.id}-paragraph-${index}`}>{paragraph}</p>)}
                </div>
                {currentTrack.imageSlots.length > 0 && <div className="image-slots" aria-label="Optional track images" data-testid={`images-track-${currentTrack.id}`}>
                  {currentTrack.imageSlots.map((slot, index) => <div className="image-slot" key={`${currentTrack.id}-image-${index}`} data-testid={`image-slot-${currentTrack.id}-${index + 1}`}>{slot.src ? <img src={slot.src} alt={slot.alt || `Image ${index + 1} for ${currentTrack.title}`} /> : <span>Image space · {String(index + 1).padStart(2, '0')}</span>}</div>)}
                </div>}
                <div className="letter-actions">
                  {mode === 'guided' ? (
                    <>
                      <button className="continue-button" onClick={() => activeIndex === tracks.length - 1 ? setStarted(false) : advance()} data-testid="button-next-chapter">{activeIndex === tracks.length - 1 ? <>Finish this letter <Check size={14} /></> : <>Continue to the next song <ArrowRight size={14} /></>}</button>
                      <span className="progress-note">{activeIndex + 1} of {tracks.length} · original order</span>
                    </>
                  ) : (
                    <>
                      <button className="continue-button" onClick={goBack} disabled={activeIndex === 0} data-testid="button-previous-track"><ArrowLeft size={14} /> Previous</button>
                      <button className="continue-button" onClick={advance} disabled={activeIndex === tracks.length - 1} data-testid="button-next-track">Next <ArrowRight size={14} /></button>
                      <button className="return-button" onClick={() => setMode('guided')} data-testid="button-return-guided"><Headphones size={14} /> Return to Guided</button>
                    </>
                  )}
                </div>
                {mode === 'guided' && activeIndex === tracks.length - 1 && <div className="finished" aria-live="polite" data-testid="status-guided-finished"><h2>The last note.</h2><p className="paragraph">That’s the whole letter. Take a moment with the songs; you can always begin again.</p><button className="return-button" onClick={() => { setActiveIndex(0); setStarted(true); }} data-testid="button-restart"><RotateCcw size={14} /> Start from the beginning</button></div>}
              </article>
            </motion.section>
          )}
        </AnimatePresence>
        <div className="footer-note">Made for one listener · kept between the lines</div>
      </div>
    </main>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <RoutedErrorBoundary><Switch><Route path="/" component={Home} /><Route component={NotFound} /></Switch></RoutedErrorBoundary>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
