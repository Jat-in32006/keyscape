export default function TypingText({ lesson, chars, cursor, finished }) {
  let flatIndex = 0;

  const renderChar = (ch, index) => {
    const entry = chars[index];
    if (!entry) return null;
    const current = index === cursor && !finished;
    const classes = ['char'];
    if (ch === ' ') classes.push('space');
    if (entry.status !== 'pending') classes.push(entry.status);
    if (current) classes.push('current');

    let display = ch === ' ' ? '\u00A0' : ch;
    if (entry.status === 'wrong') {
      display = entry.typed === ' ' ? '␣' : entry.typed;
    }

    return (
      <span
        key={`${index}-${entry.status}-${entry.typed}`}
        className={classes.join(' ')}
        data-index={index}
      >
        {display}
      </span>
    );
  };

  return (
    <div className={`text-lines ${finished ? 'is-finished' : ''}`} key={lesson.id}>
      {lesson.lines.map((line, lineIndex) => {
        const words = line.split(' ');
        return (
          <div className="text-line" key={lineIndex} style={{ '--line-index': lineIndex }}>
            {words.map((word, wordIndex) => {
              const wordStart = flatIndex;
              const wordChars = [...word].map((ch) => {
                const node = renderChar(ch, flatIndex);
                flatIndex += 1;
                return node;
              });
              const wordEnd = flatIndex - 1;
              const wordActive = cursor >= wordStart && cursor <= wordEnd && !finished;
              let spaceNode = null;
              if (wordIndex < words.length - 1) {
                spaceNode = renderChar(' ', flatIndex);
                flatIndex += 1;
              }
              return (
                <span className="word-group" key={`${lineIndex}-${wordIndex}`}>
                  <span className={`word ${wordActive ? 'active-word' : ''}`}>{wordChars}</span>
                  {spaceNode}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
