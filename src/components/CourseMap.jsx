import { LESSONS, SECTIONS } from '../data/lessons.js';
import { IconCheck, IconStar } from './Icons.jsx';

// The course as section rows of lesson tiles. Used on the home screen and in
// the lesson drawer. Tile states: next ("Start here"), done with stars, not started.
export default function CourseMap({ progress = {}, currentLessonId = null, nextLessonId = null, onSelect, compact = false }) {
  const safe = progress && typeof progress === 'object' ? progress : {};
  let nextId = nextLessonId;
  if (nextId == null) {
    const open = LESSONS.find((lesson) => !(safe[lesson.id]?.stars > 0));
    nextId = open ? open.id : null;
  }

  return (
    <div className={`course-map ${compact ? 'is-compact' : ''}`}>
      {SECTIONS.map((section) => {
        const lessons = LESSONS.filter((lesson) => lesson.id >= section.range[0] && lesson.id <= section.range[1]);
        const minutes = lessons.reduce((sum, lesson) => sum + (lesson.minutes || 1), 0);
        return (
          <section className="course-section" key={section.id}>
            <div className="course-section-head">
              <h3>{section.title}</h3>
              <span>
                {lessons.length} lessons, about {minutes} min
              </span>
            </div>
            <div className="course-tiles">
              {lessons.map((lesson) => {
                const stars = safe[lesson.id]?.stars || 0;
                const isNext = lesson.id === nextId && stars === 0;
                const active = lesson.id === currentLessonId;
                const state = stars > 0 ? `${stars} of 5 stars` : isNext ? 'Start here' : 'Not started';
                return (
                  <button
                    type="button"
                    key={lesson.id}
                    className={`course-tile ${stars > 0 ? 'is-done' : ''} ${isNext ? 'is-next' : ''} ${active ? 'is-active' : ''}`}
                    onClick={() => onSelect(lesson.id)}
                    aria-label={`Lesson ${lesson.id}: ${lesson.title}. ${state}`}
                    aria-current={active ? 'true' : undefined}
                    title={`${lesson.id}. ${lesson.title}`}
                  >
                    <span className="course-tile-num">{stars > 0 ? <IconCheck width="14" height="14" /> : lesson.id}</span>
                    {!compact && <span className="course-tile-title">{lesson.title}</span>}
                    <span className="course-tile-meta">
                      {stars > 0 ? (
                        <>
                          <IconStar width="11" height="11" /> {stars}
                        </>
                      ) : isNext ? (
                        'Start here'
                      ) : (
                        `${lesson.minutes} min`
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
