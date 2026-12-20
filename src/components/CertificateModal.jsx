import { useEffect, useState } from 'react';
import { certificateFileName, makeCertificateBlob } from '../lib/certificate.js';
import { IconX } from './Icons.jsx';

const NAME_KEY = 'keyscape:name:v1';

function loadName() {
  try {
    return localStorage.getItem(NAME_KEY) || '';
  } catch {
    return '';
  }
}

export default function CertificateModal({ open, bestWpm, bestAccuracy, onClose }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName((previous) => previous || loadName());
    setError('');
  }, [open]);

  if (!open) return null;

  const clean = name.replace(/\s+/g, ' ').trim();
  const canDownload = clean.length >= 2 && !busy;

  const download = async () => {
    if (!canDownload) return;
    setBusy(true);
    setError('');
    try {
      const displayName = clean.slice(0, 60);
      const dateText = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      const blob = await makeCertificateBlob({ name: displayName, wpm: bestWpm, accuracy: bestAccuracy, dateText });
      try {
        localStorage.setItem(NAME_KEY, displayName);
      } catch {
        // Storage is optional.
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = certificateFileName(displayName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch {
      setError('The certificate could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="certificate-card" role="dialog" aria-modal="true" aria-labelledby="certificate-title">
        <button type="button" className="icon-btn practice-close" onClick={onClose} aria-label="Close certificate">
          <IconX />
        </button>
        <span className="panel-kicker">Lesson 30 complete</span>
        <h2 id="certificate-title">Your certificate</h2>
        <p className="practice-lead">
          Type the name to print on your certificate. No account is needed. It uses your best speed and accuracy from this
          browser, and it downloads as a PNG image.
        </p>
        <div className="certificate-stats">
          <span>
            <strong>{bestWpm}</strong> WPM best speed
          </span>
          <span>
            <strong>{bestAccuracy}%</strong> best accuracy
          </span>
        </div>
        <label className="certificate-field" htmlFor="certificate-name">
          <span>Name on the certificate</span>
          <input
            id="certificate-name"
            type="text"
            value={name}
            maxLength={60}
            placeholder="Type your name"
            autoComplete="off"
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                download();
              }
            }}
          />
        </label>
        {clean.length > 0 && clean.length < 2 && <p className="certificate-error">Use at least 2 letters for the name.</p>}
        {error && <p className="certificate-error">{error}</p>}
        <div className="practice-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" disabled={!canDownload} onClick={download}>
            {busy ? 'Preparing…' : 'Download certificate'}
          </button>
        </div>
      </div>
    </div>
  );
}
