import { type ReactNode, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Check,
  Disc3,
  Headphones,
  RotateCcw,
} from 'lucide-react';
import { tracks } from '@/data/tracks';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();

type Mode = 'guided' | 'explore';

function playerSource(url: string) {
  if (!url.trim()) return { kind: 'empty' as const, src: '' };
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'open.spotify.com' || host === 'play.spotify.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts[0] === 'embed') parts.shift();
      if (['track', 'album', 'playlist', 'episode', 'show'].includes(parts[0] ?? '')) {
        return { kind: 'spotify' as const, src: `https://open.spotify.com/embed/${parts[0]}/${parts[1]}` };
      }
    }
    if (host === 'youtu.be' || host.endsWith('youtube.com') || host === 'youtube-nocookie.com') {
      const videoId = host === 'youtu.be'
        ? parsed.pathname.slice(1)
        : parsed.pathname.startsWith('/embed/')
          ? parsed.pathname.split('/')[2]
          : parsed.searchParams.get('v');
      if (videoId) return { kind: 'youtube' as const, src: `https://www.youtube-nocookie.com/embed/${videoId}` };
    }
    if (/\.(mp3|m4a|aac|ogg|oga|wav|flac|opus)(?:$|[?#])/i.test(url)) {
      return { kind: 'audio' as const, src: url };
    }
    return { kind: 'unsupported' as const, src: '' };
  } catch {
    return { kind: 'unsupported' as const, src: '' };
  }
}

function Home() {
  const [mode, setMode] = useState<Mode>('guided');
  const [activeIndex, setActiveIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const currentTrack = tracks[activeIndex];
  const player = playerSource(currentTrack.embedUrl);

  const chooseMode = (nextMode: Mode) => {
    setMode(nextMode);
    setFinished(false);
    if (nextMode === 'guided') setActiveIndex(0);
  };

  const selectTrack = (index: number) => {
    setActiveIndex(index);
    setFinished(false);
  };

  const advance = () => {
    if (mode === 'guided' && activeIndex === tracks.length - 1) {
      setFinished(true);
      return;
    }
    setActiveIndex((index) => Math.min(index + 1, tracks.length - 1));
  };

  const goBack = () => {
    setActiveIndex((index) => Math.max(index - 1, 0));
    setFinished(false);
  };

  const restart = () => {
    setActiveIndex(0);
    setFinished(false);
  };

  return (
    <main className="journal-page" data-testid="page-music-journal">
      <header className="topbar">
        <div className="wordmark" data-testid="text-journal-name">
          <span className="wordmark-mark"><AudioLines size={15} strokeWidth={1.5} /></span>
          <span>between the tracks</span>
        </div>
        <div className="top-note">A private listening letter</div>
      </header>

      <div className="page-wrap">
        <section className="intro" aria-labelledby="journal-heading">
          <div className="eyebrow">A little collection, in order</div>
          <h1 id="journal-heading">Read between<br /><em>the tracks.</em></h1>
          <p>A song, a thought, and a little space to listen.</p>
          <div className="mode-control" role="group" aria-label="Listening mode">
            <button
              className={`mode-button ${mode === 'guided' ? 'active' : ''}`}
              onClick={() => chooseMode('guided')}
              aria-pressed={mode === 'guided'}
              data-testid="button-mode-guided"
            >
              <Headphones size={14} /> Guided
            </button>
            <button
              className={`mode-button ${mode === 'explore' ? 'active' : ''}`}
              onClick={() => chooseMode('explore')}
              aria-pressed={mode === 'explore'}
              data-testid="button-mode-explore"
            >
              <Disc3 size={14} /> Explore
            </button>
          </div>
        </section>

        <AnimatePresence mode="wait">
          {finished ? (
            <motion.section
              key="finished"
              className="finished"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              aria-live="polite"
              data-testid="status-guided-finished"
            >
              <div className="finished-mark"><Check size={23} strokeWidth={1.4} /></div>
              <div className="eyebrow">The last note</div>
              <h2>That’s the whole letter.</h2>
              <p>Take a moment with the songs. You can always begin again.</p>
              <button className="restart-button" onClick={restart} data-testid="button-restart">
                <RotateCcw size={14} /> Start from the beginning
              </button>
            </motion.section>
          ) : (
            <motion.div
              key={`${mode}-${currentTrack.id}`}
              className="layout"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <article className="letter" aria-live="polite">
                <div className="chapter-meta" data-testid={`text-chapter-number-${currentTrack.id}`}>
                  <span>Chapter {String(activeIndex + 1).padStart(2, '0')}</span>
                  <span className="chapter-line" />
                  <span>{mode === 'guided' ? 'In sequence' : 'Explore at your pace'}</span>
                </div>
                <h2 className="song-title" data-testid={`text-track-title-${currentTrack.id}`}>{currentTrack.title}</h2>
                <p className="song-artist" data-testid={`text-track-artist-${currentTrack.id}`}>{currentTrack.artist}</p>
                <p className="paragraph" data-testid={`text-track-note-${currentTrack.id}`}>{currentTrack.paragraph}</p>
                <div className="letter-footer">
                  {mode === 'guided' ? (
                    <button className="continue-button" onClick={advance} data-testid="button-next-chapter">
                      {activeIndex === tracks.length - 1 ? 'Finish this letter' : 'Continue to the next song'}
                      <ArrowRight size={15} />
                    </button>
                  ) : (
                    <>
                      <button
                        className="continue-button"
                        onClick={goBack}
                        disabled={activeIndex === 0}
                        aria-label="Previous song"
                        data-testid="button-previous-track"
                        style={{ opacity: activeIndex === 0 ? 0.48 : 1 }}
                      >
                        <ArrowLeft size={15} /> Previous
                      </button>
                      <button
                        className="continue-button"
                        onClick={advance}
                        disabled={activeIndex === tracks.length - 1}
                        data-testid="button-next-track"
                        style={{ opacity: activeIndex === tracks.length - 1 ? 0.48 : 1 }}
                      >
                        Next song <ArrowRight size={15} />
                      </button>
                    </>
                  )}
                  {mode === 'guided' && <span className="end-hint">Read at your own pace</span>}
                </div>
                <div className="letter-progress" aria-label={`${activeIndex + 1} of ${tracks.length} songs`}>
                  <span style={{ width: `${((activeIndex + 1) / tracks.length) * 100}%` }} />
                </div>
              </article>

              <aside className="side-rail" aria-label="Song and playlist details">
                <div className="record-card">
                  <div
                    className="record-art"
                    data-testid={`artwork-track-${currentTrack.id}`}
                    style={currentTrack.coverUrl ? { backgroundImage: `url("${currentTrack.coverUrl}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
                  >
                    <div className="art-caption">Listening letter · {String(activeIndex + 1).padStart(2, '0')}</div>
                    <span className="art-orbit" />
                    <div className="record-label">{currentTrack.title}</div>
                  </div>
                  <div className="card-caption"><span>Side A</span><span>{String(activeIndex + 1).padStart(2, '0')} / {String(tracks.length).padStart(2, '0')}</span></div>
                </div>

                <section className="player-wrap" aria-label="Song player">
                  <div className="player-label"><span>Listen here</span><span>{player.kind === 'empty' ? 'Awaiting a link' : 'Embedded player'}</span></div>
                  <div className="player-box" data-testid={`player-track-${currentTrack.id}`}>
                    {player.kind === 'empty' ? (
                      <div className="player-empty">Demonstration player — add an embed URL to this song’s entry to enable playback.</div>
                    ) : player.kind === 'spotify' ? (
                      <iframe className="embed-frame" src={player.src} title={`Listen to ${currentTrack.title} on Spotify`} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
                    ) : player.kind === 'youtube' ? (
                      <iframe className="embed-frame youtube" src={player.src} title={`Listen to ${currentTrack.title} on YouTube`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" />
                    ) : player.kind === 'audio' ? (
                      <audio className="audio-player" src={player.src} controls preload="none" data-testid={`audio-track-${currentTrack.id}`} />
                    ) : (
                      <div className="player-empty">This link format isn’t supported here. Use a Spotify, YouTube, or direct audio URL.</div>
                    )}
                  </div>
                </section>

                <section className="tracklist" aria-label="Playlist">
                  <div className="tracklist-heading"><span>{mode === 'explore' ? 'Choose a song' : 'In this letter'}</span><span>{tracks.length} songs</span></div>
                  {tracks.map((track, index) => (
                    <button
                      key={track.id}
                      className={`track-choice ${activeIndex === index ? 'selected' : ''}`}
                      onClick={() => selectTrack(index)}
                      disabled={mode === 'guided'}
                      aria-current={activeIndex === index ? 'true' : undefined}
                      data-testid={`button-select-track-${track.id}`}
                    >
                      <span className="track-index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="track-choice-copy">
                        <span className="track-choice-title">{track.title}</span>
                        <span className="track-choice-artist">{track.artist}</span>
                      </span>
                      {activeIndex === index && <AudioLines size={14} />}
                    </button>
                  ))}
                </section>
              </aside>
            </motion.div>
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
          <RoutedErrorBoundary>
            <Switch>
              <Route path="/" component={Home} />
              <Route component={NotFound} />
            </Switch>
          </RoutedErrorBoundary>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
