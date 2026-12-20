export default function PhoneNotice({ onOpenLessons, onOpenStats }) {
  return (
    <div className="phone-notice" role="note" aria-label="Keyboard needed">
      <span className="phone-notice-mark" aria-hidden="true">
        ⌨
      </span>
      <h2>Keyscape needs a real keyboard</h2>
      <p>Touch typing needs a physical keyboard. Open this page on a computer, or on a tablet with a keyboard, to practice.</p>
      <p>On this phone you can still browse the lessons and see your progress.</p>
      <div className="phone-notice-actions">
        <button type="button" className="btn btn-primary" onClick={onOpenLessons}>
          Browse lessons
        </button>
        <button type="button" className="btn btn-secondary" onClick={onOpenStats}>
          See progress
        </button>
      </div>
    </div>
  );
}
