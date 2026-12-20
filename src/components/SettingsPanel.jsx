import { TARGET_WPM_OPTIONS } from '../lib/scoring.js';
import { QUALITY_LEVELS, VIEW_LAYOUTS, getWorkspace } from '../three/workspaces/manifest.js';
import { IconX } from './Icons.jsx';

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch-knob" />
    </button>
  );
}

const TEXT_SIZES = [
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
];

const THEMES = [
  { id: 'auto', label: 'Auto' },
  { id: 'day', label: 'Day' },
  { id: 'evening', label: 'Evening' },
];

export default function SettingsPanel({ open, settings, onChange, onClose, onOpenExplorer, onOpenAudio }) {
  const set = (patch) => onChange(patch);
  const workspace = getWorkspace(settings.workspace);
  const layout = settings.layout || 'standard';
  const quality = settings.quality || 'balanced';
  const musicVolume = settings.musicVolume ?? 0.5;
  const envVolume = settings.envVolume ?? 0.7;
  const envOn = settings.ambience !== false;
  const soundOn = settings.sound !== false;
  const soundVolume = Math.max(0, Math.min(1, Number(settings.soundVolume ?? 0.3) || 0));

  return (
    <aside className={`settings-panel ${open ? 'open' : ''}`} aria-label="Lesson settings" aria-hidden={!open}>
      <div className="panel-head">
        <div>
          <h2>Lesson settings</h2>
          <p>Make the practice screen fit you.</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
          <IconX />
        </button>
      </div>

      <div className="settings-body">
        <div className="setting-block">
          <div className="setting-copy">
            <strong>Workspace</strong>
            <span>{workspace.name}: {workspace.tag.toLowerCase()}. Type in 10 different 3D places.</span>
          </div>
          <button type="button" className="btn btn-secondary ws-open-btn" onClick={onOpenExplorer}>
            Open Workspace Explorer
          </button>
        </div>

        <div className="setting-block">
          <div className="setting-copy">
            <strong>Focus audio</strong>
            <span>Music, noise and nature loops. Preview and pick sounds in the library.</span>
          </div>
          <button type="button" className="btn btn-secondary ws-open-btn" onClick={onOpenAudio}>
            Open Focus Audio Library
          </button>
          <label className="settings-slider">
            <span>
              Music volume <em>{settings.musicMuted ? 'Muted' : `${Math.round(musicVolume * 100)}%`}</em>
            </span>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={Math.round(musicVolume * 100)}
              aria-label="Music volume"
              onChange={(event) => set({ musicVolume: Number(event.target.value) / 100 })}
            />
          </label>
          <label className="settings-slider">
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
              onChange={(event) => set({ envVolume: Number(event.target.value) / 100 })}
            />
          </label>
        </div>

        <div className="setting-block">
          <div className="setting-copy">
            <strong>Practice view</strong>
            <span>Standard shows every panel. Immersive hides extra UI. Focus dims the world.</span>
          </div>
          <div className="segmented" role="group" aria-label="Practice view">
            {VIEW_LAYOUTS.map((item) => {
              const active = layout === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  className={active ? 'active' : ''}
                  aria-pressed={active}
                  onClick={() => set({ layout: item.id })}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="setting-block">
          <div className="setting-copy">
            <strong>Theme</strong>
            <span>Day is bright and calm. Evening is dark. Auto follows your system setting.</span>
          </div>
          <div className="segmented" role="group" aria-label="Theme">
            {THEMES.map((item) => {
              const current = settings.theme || 'auto';
              const active = current === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  className={active ? 'active' : ''}
                  aria-pressed={active}
                  onClick={() => set({ theme: item.id })}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="setting-row">
          <div className="setting-copy">
            <strong>Animated hand guide</strong>
            <span>Show fingers moving to the next key</span>
          </div>
          <Switch checked={settings.hands} onChange={(value) => set({ hands: value })} label="Animated hand guide" />
        </div>

        <div className="setting-row">
          <div className="setting-copy">
            <strong>Hand bones</strong>
            <span>Show the bone and joint guide inside the hands</span>
          </div>
          <Switch checked={settings.bones !== false} onChange={(value) => set({ bones: value })} label="Hand bones" />
        </div>

        <div className="setting-row">
          <div className="setting-copy">
            <strong>On-screen keyboard</strong>
            <span>Highlight the key you need to press</span>
          </div>
          <Switch checked={settings.keyboard} onChange={(value) => set({ keyboard: value })} label="On-screen keyboard" />
        </div>

        <div className="setting-row sound-row">
          <div className="setting-copy">
            <strong>Key sounds</strong>
            <span>A soft click for every press and mistake</span>
          </div>
          <Switch checked={soundOn} onChange={(value) => set({ sound: value })} label="Key sounds" />
          <label className="settings-slider sound-volume">
            <span>
              Key sound volume <em>{soundOn ? `${Math.round(soundVolume * 100)}%` : 'Off'}</em>
            </span>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={Math.round(soundVolume * 100)}
              aria-label="Key sound volume"
              disabled={!soundOn}
              onChange={(event) => set({ soundVolume: Number(event.target.value) / 100 })}
            />
          </label>
        </div>

        <div className="setting-row">
          <div className="setting-copy">
            <strong>Environmental sounds</strong>
            <span>Workspace water, birds, café, fire, rain and night insects. Turn off to use focus music alone.</span>
          </div>
          <Switch checked={envOn} onChange={(value) => set({ ambience: value })} label="Environmental sounds" />
        </div>

        <div className="setting-row">
          <div className="setting-copy">
            <strong>Calm mode</strong>
            <span>Turn off falling weather, camera drift and confetti</span>
          </div>
          <Switch checked={Boolean(settings.calm)} onChange={(value) => set({ calm: value })} label="Calm mode" />
        </div>

        <div className="setting-block">
          <div className="setting-copy">
            <strong>Graphics quality</strong>
            <span>Lower quality uses less GPU power on older laptops.</span>
          </div>
          <div className="segmented" role="group" aria-label="Graphics quality">
            {QUALITY_LEVELS.map((item) => {
              const active = quality === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  className={active ? 'active' : ''}
                  aria-pressed={active}
                  title={item.hint}
                  onClick={() => set({ quality: item.id })}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="setting-block">
          <div className="setting-copy">
            <strong>Target speed</strong>
            <span>Auto uses the 5-star speed for each section: home 8, top 12, bottom 14, caps 15, mastery and real text 25 WPM.</span>
          </div>
          <div className="segmented" role="group" aria-label="Target speed">
            {TARGET_WPM_OPTIONS.map((item) => {
              const current = settings.targetWpm || 'auto';
              const active = current === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  className={active ? 'active' : ''}
                  aria-pressed={active}
                  onClick={() => set({ targetWpm: item.id })}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="setting-block">
          <div className="setting-copy">
            <strong>Lesson text size</strong>
            <span>Adjust the reading size of the exercise</span>
          </div>
          <div className="segmented" role="group" aria-label="Lesson text size">
            {TEXT_SIZES.map((size) => (
              <button
                type="button"
                key={size.id}
                className={settings.fontScale === size.id ? 'active' : ''}
                aria-pressed={settings.fontScale === size.id}
                onClick={() => set({ fontScale: size.id })}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-note">
          <span className="note-mark" aria-hidden="true">
            i
          </span>
          <p>
            A wrong key turns coral and blocks the cursor. Press the right key again, or use Backspace to clear it. Corrected
            letters get an amber underline.
          </p>
        </div>
      </div>
    </aside>
  );
}
