import { useEffect, useMemo, useState } from 'react';
import { VIEW_LAYOUTS, WEATHER_LABELS, WORKSPACES, getWorkspace } from '../three/workspaces/manifest.js';
import WorkspacePreview from './WorkspacePreview.jsx';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'favorites', label: 'Favourites' },
  { id: 'recent', label: 'Recent' },
];

export default function WorkspaceExplorer({
  open,
  workspace,
  settings,
  resolvedWeather,
  library,
  status,
  onSelect,
  onToggleFavorite,
  onChange,
  onCamera,
  onClose,
}) {
  const [filter, setFilter] = useState('all');
  const [seat, setSeat] = useState(0);

  useEffect(() => {
    if (open) setSeat(0);
  }, [open, workspace.id]);

  const items = useMemo(() => {
    if (filter === 'favorites') return library.favorites.map(getWorkspace).filter(Boolean);
    if (filter === 'recent') return library.recent.map(getWorkspace).filter(Boolean);
    return WORKSPACES;
  }, [filter, library.favorites, library.recent]);

  const favorite = library.favorites.includes(workspace.id);
  const weatherChoice = settings.weather || 'auto';
  const layout = settings.layout || 'standard';
  const weatherOptions = ['auto', ...workspace.weather.options];
  const loading = Boolean(status?.loading);
  const loadingName = status?.id ? getWorkspace(status.id).name : workspace.name;

  const chooseSeat = (index) => {
    setSeat(index);
    onCamera?.({ type: 'seat', index });
  };
  const sendCamera = (cmd) => onCamera?.(cmd);

  return (
    <div
      className={`explorer ${open ? 'open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Workspace Explorer"
      aria-hidden={!open}
      inert={open ? undefined : true}
    >
      <header className="explorer-top">
        <div className="explorer-brand">
          <span className="explorer-mark" aria-hidden="true">
            K
          </span>
          <div>
            <span className="explorer-kicker">Keyscape</span>
            <strong>Workspace Explorer</strong>
          </div>
        </div>

        <div className="explorer-current" aria-live="polite">
          <span className="explorer-kicker">Now exploring</span>
          <strong>{workspace.name}</strong>
          <span className="explorer-mood">
            {workspace.kind}, {WEATHER_LABELS[resolvedWeather] || resolvedWeather}
          </span>
        </div>

        <div className="explorer-actions">
          <div className="explorer-view" role="group" aria-label="Practice view">
            {VIEW_LAYOUTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={layout === item.id ? 'is-on' : ''}
                aria-pressed={layout === item.id}
                title={item.hint}
                onClick={() => onChange({ layout: item.id })}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button type="button" className="explorer-back" onClick={onClose}>
            Back to typing
          </button>
        </div>
      </header>

      <div className="explorer-body">
        <aside className="explorer-browser" aria-label="Choose a workspace">
          <div className="explorer-browser-head">
            <div>
              <h2>Where do you want to type?</h2>
            </div>
            <div className="explorer-filters" role="group" aria-label="Filter workspaces">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={filter === item.id ? 'is-on' : ''}
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="explorer-grid">
            {items.map((item) => {
              const active = item.id === workspace.id;
              const saved = library.favorites.includes(item.id);
              return (
                <div className={`ws-card-wrap ${active ? 'is-active' : ''}`} key={item.id}>
                  <button
                    type="button"
                    className="ws-card"
                    aria-pressed={active}
                    aria-label={`Explore ${item.name}`}
                    onClick={() => onSelect(item.id)}
                  >
                    <WorkspacePreview workspace={item} />
                    <span className="ws-card-copy">
                      <strong title={item.name}>{item.name}</strong>
                      <span>{item.tag}</span>
                    </span>
                    {active && <span className="ws-card-badge">Viewing</span>}
                  </button>
                  <button
                    type="button"
                    className={`ws-fav-btn ${saved ? 'is-on' : ''}`}
                    aria-label={saved ? `Remove ${item.name} from favourites` : `Save ${item.name} to favourites`}
                    aria-pressed={saved}
                    title={saved ? 'Remove from favourites' : 'Save to favourites'}
                    onClick={() => onToggleFavorite(item.id)}
                  >
                    {saved ? '★' : '☆'}
                  </button>
                </div>
              );
            })}
          </div>

          {items.length === 0 && (
            <p className="explorer-empty">
              {filter === 'favorites'
                ? 'No favourites yet. Tap the star on a workspace card to save it here.'
                : 'No recent workspaces yet. Pick a world and it will show up here.'}
            </p>
          )}
          <p className="explorer-footnote">Your lesson, timer and typed letters stay safe while you explore.</p>
        </aside>

        <section className="explorer-stage" aria-label="Live 3D workspace view">
          <div className="explorer-hint">Drag the scene to look around, or scroll to zoom</div>

          {loading && (
            <div className="explorer-status" role="status">
              <i aria-hidden="true" />
              Loading {loadingName}…
            </div>
          )}
          {!loading && status?.error && (
            <div className="explorer-status is-error" role="alert">
              {status.error}
            </div>
          )}

          <div className="explorer-caption">
            <div className="explorer-title-row">
              <div>
                <span className="explorer-kicker">
                  {workspace.kind}, {workspace.tag}
                </span>
                <h2>{workspace.name}</h2>
              </div>
              <button
                type="button"
                className={`ws-save ${favorite ? 'is-on' : ''}`}
                aria-pressed={favorite}
                onClick={() => onToggleFavorite(workspace.id)}
              >
                {favorite ? '★ Saved' : '☆ Save'}
              </button>
            </div>
            <p>{workspace.blurb}</p>

            <div className="explorer-row">
              <span className="explorer-label">Atmosphere</span>
              <div className="explorer-chips" role="group" aria-label="Weather">
                {weatherOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={weatherChoice === option ? 'is-on' : ''}
                    aria-pressed={weatherChoice === option}
                    onClick={() => onChange({ weather: option })}
                  >
                    {WEATHER_LABELS[option]}
                  </button>
                ))}
              </div>
            </div>

            <div className="explorer-row">
              <span className="explorer-label">Seat</span>
              <div className="explorer-chips" role="group" aria-label="Seating position">
                {workspace.seats.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className={seat === index ? 'is-on' : ''}
                    aria-pressed={seat === index}
                    onClick={() => chooseSeat(index)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="explorer-dock" role="group" aria-label="Camera controls">
            <button type="button" onClick={() => sendCamera({ type: 'orbit', dyaw: -0.55, dEl: 0 })} aria-label="Turn camera left" title="Turn left">
              ↺
            </button>
            <button type="button" onClick={() => sendCamera({ type: 'orbit', dyaw: 0, dEl: -0.16 })} aria-label="Lower the camera" title="Lower view">
              ↓
            </button>
            <button type="button" onClick={() => sendCamera({ type: 'orbit', dyaw: 0, dEl: 0.16 })} aria-label="Raise the camera" title="Raise view">
              ↑
            </button>
            <button type="button" onClick={() => sendCamera({ type: 'orbit', dyaw: 0.55, dEl: 0 })} aria-label="Turn camera right" title="Turn right">
              ↻
            </button>
            <span className="explorer-dock-sep" aria-hidden="true" />
            <button type="button" onClick={() => sendCamera({ type: 'zoom', factor: 0.86 })} aria-label="Zoom out" title="Zoom out">
              −
            </button>
            <button type="button" onClick={() => sendCamera({ type: 'zoom', factor: 1.16 })} aria-label="Zoom in" title="Zoom in">
              +
            </button>
            <button type="button" className="is-wide" onClick={() => chooseSeat(0)} aria-label="Reset camera to the first seat" title="Reset view">
              Reset
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
