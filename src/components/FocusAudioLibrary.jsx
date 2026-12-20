import { useEffect, useMemo, useState } from 'react';
import { AUDIO_CATEGORIES, AUDIO_TRACKS, getCategory } from '../audio/library.js';

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
    </svg>
  );
}

function VolumeIcon({ muted }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M4 9.5h3.4L12 5.6v12.8l-4.6-3.9H4z" fill="currentColor" />
      {muted ? (
        <path d="M15.5 9l5 6m0-6l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      ) : (
        <>
          <path d="M15.2 9.2a4 4 0 010 5.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M17.8 6.6a7.6 7.6 0 010 10.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
}

function shortLicence(track) {
  if (track.licence.includes('CC BY 4.0')) return 'CC BY 4.0';
  if (track.licence.includes('CC0')) return 'CC0';
  return track.licence;
}

function formatLength(seconds) {
  const m = Math.floor((seconds || 0) / 60);
  const s = Math.round((seconds || 0) % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function FocusAudioLibrary({
  open,
  settings,
  track,
  playing,
  favorites,
  workspace,
  theme,
  onChange,
  onPlayTrack,
  onTogglePlay,
  onToggleFavorite,
  onClose,
}) {
  const [category, setCategory] = useState('all');
  const [filter, setFilter] = useState('all');
  const [showCredits, setShowCredits] = useState(false);

  useEffect(() => {
    if (!open) {
      setShowCredits(false);
    }
  }, [open]);

  const favouriteSet = useMemo(() => new Set(favorites), [favorites]);
  const counts = useMemo(() => {
    const map = { all: AUDIO_TRACKS.length };
    AUDIO_TRACKS.forEach((item) => {
      map[item.category] = (map[item.category] || 0) + 1;
    });
    return map;
  }, []);
  const list = useMemo(() => {
    let items = filter === 'favorites' ? AUDIO_TRACKS.filter((item) => favouriteSet.has(item.id)) : AUDIO_TRACKS;
    if (category !== 'all') items = items.filter((item) => item.category === category);
    return items;
  }, [category, filter, favouriteSet]);

  const envOn = settings.ambience !== false;
  const musicVolume = settings.musicVolume ?? 0.5;
  const envVolume = settings.envVolume ?? 0.7;
  const muted = Boolean(settings.musicMuted);
  const current = track || null;
  const activeCategory = getCategory(current?.category);
  const themeLabel = theme === 'day' ? 'Day' : 'Night';

  return (
    <div
      className={`audio-lib ${open ? 'open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Focus Audio Library"
      aria-hidden={!open}
      inert={open ? undefined : true}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="audio-shell" onMouseDown={(event) => event.stopPropagation()}>
        <header className="audio-head">
          <div className="audio-head-left">
            <span className="audio-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path d="M9 18.2V6.4l9-2v11.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="6.8" cy="18.2" r="2.4" fill="currentColor" />
                <circle cx="15.8" cy="16.2" r="2.4" fill="currentColor" />
              </svg>
            </span>
            <div>
              <span className="explorer-kicker">Keyscape Sound</span>
              <h2>Focus Audio Library</h2>
            </div>
          </div>
          <p className="audio-head-note">
            Preview a sound, then keep typing. Only the playing track is loaded.
          </p>
          <button type="button" className="explorer-back" onClick={onClose}>
            Back to typing
          </button>
        </header>

        <div className="audio-body">
          <aside className="audio-cats" aria-label="Audio categories">
            <span className="audio-side-title">Categories</span>
            <button
              type="button"
              className={`audio-cat ${category === 'all' ? 'is-on' : ''}`}
              aria-pressed={category === 'all'}
              onClick={() => {
                setCategory('all');
                setShowCredits(false);
              }}
            >
              <span>All sounds</span>
              <em>{counts.all}</em>
            </button>
            {AUDIO_CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`audio-cat ${category === item.id ? 'is-on' : ''}`}
                aria-pressed={category === item.id}
                title={item.blurb}
                onClick={() => {
                  setCategory(item.id);
                  setShowCredits(false);
                }}
              >
                <span>{item.name}</span>
                <em>{counts[item.id] || 0}</em>
              </button>
            ))}
          </aside>

          <section className="audio-main" aria-label={showCredits ? 'Audio credits' : 'Audio tracks'}>
            <div className="audio-main-head">
              <div>
                <h3>{showCredits ? 'Credits & licences' : filter === 'favorites' ? 'Your favourites' : category === 'all' ? 'All focus sounds' : getCategory(category)?.name}</h3>
                {!showCredits && <p>{category === 'all' ? 'Looping music, noise and real-world ambience. Press play to preview.' : getCategory(category)?.blurb}</p>}
              </div>
              <div className="audio-main-actions">
                <div className="explorer-filters" role="group" aria-label="Filter tracks">
                  <button type="button" className={filter === 'all' && !showCredits ? 'is-on' : ''} aria-pressed={filter === 'all' && !showCredits} onClick={() => { setFilter('all'); setShowCredits(false); }}>
                    All
                  </button>
                  <button type="button" className={filter === 'favorites' && !showCredits ? 'is-on' : ''} aria-pressed={filter === 'favorites' && !showCredits} onClick={() => { setFilter('favorites'); setShowCredits(false); }}>
                    Favourites
                  </button>
                </div>
                <button type="button" className={`audio-credit-toggle ${showCredits ? 'is-on' : ''}`} aria-pressed={showCredits} onClick={() => setShowCredits((value) => !value)}>
                  Credits
                </button>
              </div>
            </div>

            {showCredits ? (
              <div className="audio-credits">
                <p className="audio-credits-intro">
                  Every track is stored on this site and edited for looping (trimmed, faded and re-encoded). CC0 tracks need no credit. CC BY 4.0 tracks are credited below. Full records are in <code>AUDIO_CREDITS.md</code>.
                </p>
                <ul>
                  {AUDIO_TRACKS.map((item) => (
                    <li key={item.id}>
                      <div>
                        <strong>{item.title}</strong>
                        <span>
                          {item.creator}, {getCategory(item.category)?.name || item.category}
                        </span>
                      </div>
                      <div className="audio-credit-meta">
                        <a href={item.licenceUrl} target="_blank" rel="noreferrer">
                          {shortLicence(item)}
                        </a>
                        <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                          {item.sourceName}
                        </a>
                      </div>
                      {item.attributionRequired && <p className="audio-credit-required">{item.attribution}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="audio-grid">
                {list.map((item) => {
                  const isCurrent = current?.id === item.id;
                  const isPlaying = isCurrent && playing;
                  const favourited = favouriteSet.has(item.id);
                  return (
                    <article key={item.id} className={`audio-card ${isCurrent ? 'is-current' : ''} ${isPlaying ? 'is-playing' : ''}`}>
                      <button
                        type="button"
                        className="audio-card-play"
                        aria-label={isPlaying ? `Pause ${item.title}` : `Play ${item.title}`}
                        aria-pressed={isPlaying}
                        onClick={() => onPlayTrack(item)}
                      >
                        {isPlaying ? <PauseIcon /> : <PlayIcon />}
                      </button>
                      <button type="button" className="audio-card-text" onClick={() => onPlayTrack(item)} tabIndex={-1}>
                        <strong>{item.title}</strong>
                        <span>{item.creator}</span>
                        <span className="audio-card-meta">
                          <em className={item.attributionRequired ? 'is-by' : ''}>{shortLicence(item)}</em>
                          <em>Loop</em>
                          <em>{formatLength(item.seconds)}</em>
                        </span>
                      </button>
                      <button
                        type="button"
                        className={`audio-fav ${favourited ? 'is-on' : ''}`}
                        aria-label={favourited ? `Remove ${item.title} from favourites` : `Save ${item.title} to favourites`}
                        aria-pressed={favourited}
                        onClick={() => onToggleFavorite(item.id)}
                      >
                        {favourited ? '★' : '☆'}
                      </button>
                      {isPlaying && (
                        <span className="audio-eq" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                      )}
                    </article>
                  );
                })}
                {list.length === 0 && (
                  <div className="audio-empty">
                    <strong>{filter === 'favorites' ? 'No favourite sounds here yet.' : 'No sounds in this category.'}</strong>
                    <p>Tap the star on any card to save it for quick access.</p>
                  </div>
                )}
              </div>
            )}
          </section>

          <aside className="audio-side" aria-label="Playback controls">
            <div className="audio-now-card">
              <span className="audio-side-title">{playing ? 'Now playing' : current ? 'Paused' : 'Nothing selected'}</span>
              {current ? (
                <>
                  <strong className="audio-now-title">{current.title}</strong>
                  <span className="audio-now-meta">
                    {current.creator}, {activeCategory?.name || current.category}
                  </span>
                  <p className={`audio-now-licence ${current.attributionRequired ? 'is-by' : ''}`}>
                    {shortLicence(current)}. Loops continuously
                  </p>
                  {current.attributionRequired && <p className="audio-required-credit">{current.attribution}</p>}
                  <div className="audio-transport">
                    <button type="button" className="audio-play-big" aria-label={playing ? 'Pause focus audio' : 'Play focus audio'} onClick={onTogglePlay}>
                      {playing ? <PauseIcon /> : <PlayIcon />}
                      <span>{playing ? 'Pause' : 'Play'}</span>
                    </button>
                    <button
                      type="button"
                      className={`audio-mute ${muted ? 'is-on' : ''}`}
                      aria-label={muted ? 'Unmute focus audio' : 'Mute focus audio'}
                      aria-pressed={muted}
                      onClick={() => onChange({ musicMuted: !muted })}
                    >
                      <VolumeIcon muted={muted} />
                      <span>{muted ? 'Muted' : 'Mute'}</span>
                    </button>
                  </div>
                </>
              ) : (
                <p className="audio-now-empty">Pick any sound from the list to preview it here.</p>
              )}
            </div>

            <div className="audio-controls-card">
              <span className="audio-side-title">Focus music</span>
              <label className="audio-slider">
                <span>
                  Music volume <em>{muted ? 'Muted' : `${Math.round(musicVolume * 100)}%`}</em>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={Math.round(musicVolume * 100)}
                  aria-label="Music volume"
                  onChange={(event) => onChange({ musicVolume: Number(event.target.value) / 100 })}
                />
              </label>
              <p className="audio-help">Music and noise tracks loop on their own. They stay on when you close this library.</p>
            </div>

            <div className="audio-controls-card">
              <div className="audio-env-head">
                <div>
                  <span className="audio-side-title">Workspace environment</span>
                  <strong>{workspace.name}</strong>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={envOn}
                  aria-label="Environmental sounds"
                  className={`switch ${envOn ? 'is-on' : ''}`}
                  onClick={() => onChange({ ambience: !envOn })}
                >
                  <span className="switch-knob" />
                </button>
              </div>
              <p className="audio-env-note">
                Follows {workspace.name} in {themeLabel.toLowerCase()} mode, plus current weather. Turn it off to hear only your focus track.
              </p>
              <label className="audio-slider">
                <span>
                  Environment volume <em>{envOn ? `${Math.round(envVolume * 100)}%` : 'Off'}</em>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={Math.round(envVolume * 100)}
                  aria-label="Environment volume"
                  disabled={!envOn}
                  onChange={(event) => onChange({ envVolume: Number(event.target.value) / 100 })}
                />
              </label>
            </div>

            <p className="audio-footnote">Sounds are stored locally. Your track, volumes and favourites are saved in this browser.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
