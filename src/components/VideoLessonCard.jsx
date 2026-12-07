import { Video } from "lucide-react";

export default function VideoLessonCard({ week, lessons, access }) {
  if (!lessons?.length) return null;

  if (!access.unlocked) {
    return (
      <section
        className="video-lessons video-lessons-locked"
        aria-label={`Week ${week.weekNumber} video lessons`}
      >
        <div className="video-lessons-heading">
          <span className="video-lessons-icon" aria-hidden="true">
            <Video size={18} />
          </span>
          <div>
            <p className="eyebrow">Video lessons</p>
            <h4>Available when this week opens</h4>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="video-lessons"
      aria-label={`Week ${week.weekNumber} video lessons`}
    >
      <div className="video-lessons-heading">
        <span className="video-lessons-icon" aria-hidden="true">
          <Video size={18} />
        </span>
        <div>
          <p className="eyebrow">Video lessons</p>
          <h4>Watch this week</h4>
        </div>
        <span className="video-lessons-count">
          {lessons.length} {lessons.length === 1 ? "module" : "modules"}
        </span>
      </div>

      <div className="video-lesson-list">
        {lessons.map((lesson, index) => (
          <article className="video-lesson-card" key={lesson.id}>
            <div className="video-lesson-media">
              <video
                controls
                playsInline
                preload="metadata"
                poster={lesson.poster}
                src={lesson.src}
                aria-label={`Week ${week.weekNumber} ${lesson.title}`}
              />
            </div>
            <div className="video-lesson-meta">
              <strong className="video-week-title">{week.title}</strong>
              <span className="video-module-title">- {lesson.title}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
