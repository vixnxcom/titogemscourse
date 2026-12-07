import { FileText, Lock } from "lucide-react";
import ActivitySubmission from "./ActivitySubmission";
import VideoLessonCard from "./VideoLessonCard";
import { hasPassedWeek } from "../lib/access";
import { courseVideos } from "../lib/courseVideos";

export default function WeekCard({
  week,
  access,
  attempts,
  activitySubmission,
  activity,
  user,
  demoMode,
  onOpenMaterial,
  onStartQuiz,
  onActivitySubmitted,
  onNotice,
  onOpenActivity,
}) {
  const passed = hasPassedWeek(attempts, week.weekNumber);
  const weekAttempts = attempts
    .filter((attempt) => attempt.weekNumber === week.weekNumber)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const latestAttempt = weekAttempts[0];
  const passedAttempt = weekAttempts.find((attempt) => attempt.passed);
  const displayedAttempt = passed ? passedAttempt : latestAttempt;

  return (
    <article className={`week-card ${access.unlocked ? "is-open" : "is-locked"}`}>
      <div className="week-card-header">
        <div>
          <span className="week-kicker">Week {week.weekNumber}</span>
          <h3>{week.title}</h3>
        </div>
        <span className={`status-pill ${access.unlocked ? "open" : "locked"}`}>
          {access.unlocked ? "Open" : "Locked"}
        </span>
      </div>

      <p>{week.summary}</p>

      <div className="material-grid">
        {week.materials
          .filter((material) => material.type === "pdf")
          .map((material) => {
          return (
            <button
              key={material.id}
              type="button"
              className="material-button"
              disabled={!access.unlocked}
              title={access.unlocked ? material.title : access.reasons.join(", ")}
              onClick={() => onOpenMaterial(week, material)}
            >
              <FileText size={18} aria-hidden="true" />
              <span>PDF</span>
            </button>
          );
          })}
      </div>

      <VideoLessonCard
        week={week}
        lessons={courseVideos[week.weekNumber]}
        access={access}
      />

      <div className="week-footer">
        <button
          type="button"
          className="quiz-button"
          disabled={!access.unlocked}
          onClick={() => onStartQuiz(week, displayedAttempt)}
          title={access.unlocked ? "Start weekly quiz" : access.reasons.join(", ")}
        >
          <span className="quiz-action-emoji" aria-hidden="true">📝</span>
          <span>{passed ? "Quiz passed" : latestAttempt ? "Retake quiz" : "Take quiz"}</span>
          {(passed ? passedAttempt : latestAttempt) ? (
            <span className="quiz-score">
              {(passed ? passedAttempt : latestAttempt).scorePercent}%
            </span>
          ) : null}
        </button>
        {!access.unlocked ? (
          <div className="lock-note">
            <Lock size={16} aria-hidden="true" />
            <span>{access.reasons.join(" - ")}</span>
          </div>
        ) : null}
      </div>

      <ActivitySubmission
        week={week}
        activity={activity}
        access={access}
        submission={activitySubmission}
        user={user}
        demoMode={demoMode}
        onSubmitted={onActivitySubmitted}
        onNotice={onNotice}
        onOpenActivity={onOpenActivity}
      />
    </article>
  );
}
