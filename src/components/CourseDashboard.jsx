import { useEffect, useState } from "react";
import { LogOut, Mail, Pencil, RefreshCw, Save, UserRound } from "lucide-react";
import { courseWeeks } from "../lib/coursePlan";
import { courseActivities } from "../lib/courseActivities";
import { getCourseProgress, getWeekAccess } from "../lib/access";
import { getCourseGrade, getCumulativeScore } from "../lib/quizScoring";
import WeekCard from "./WeekCard";

const dashboardSlides = [
  "/slide2.jpg",
  "/slide3.jpg",
  "/slide4.jpg",
  "/slide5.jpg",
  "/slide6.jpg",
  "/slide7.jpg",
];

export default function CourseDashboard({
  user,
  profile,
  profileSaving,
  enrollment,
  attempts,
  activitySubmissions,
  demoMode,
  loading,
  onOpenMaterial,
  onStartQuiz,
  onActivitySubmitted,
  onNotice,
  onSaveFullName,
  onOpenActivity,
  onRefresh,
  onSignOut,
}) {
  const progress = getCourseProgress(attempts);
  const courseGrade = getCourseGrade(attempts, courseWeeks);
  const cumulativeScore = getCumulativeScore(attempts, courseWeeks);
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [editingName, setEditingName] = useState(!profile?.full_name);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeWeekNumber, setActiveWeekNumber] = useState(courseWeeks[0]?.weekNumber || 1);
  const weekAccessList = courseWeeks.map((week) => ({
    week,
    access: getWeekAccess(week, enrollment, attempts, activitySubmissions),
  }));
  const openWeeks = weekAccessList.filter(({ access }) => access.unlocked);
  const activeWeekRecord =
    weekAccessList.find(({ week }) => week.weekNumber === activeWeekNumber) ||
    weekAccessList[0];
  const activeWeek = activeWeekRecord?.week;
  const activeWeekAccess = activeWeekRecord?.access;
  const studentDisplayName =
    profile?.full_name?.trim() || user?.email?.split("@")[0] || "Student";
  const welcomeDate = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());

  useEffect(() => {
    setFullName(profile?.full_name || "");
    setEditingName(!profile?.full_name);
  }, [profile?.full_name]);

  useEffect(() => {
    const slideTimer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % dashboardSlides.length);
    }, 6000);

    return () => window.clearInterval(slideTimer);
  }, []);

  async function saveStudentName(event) {
    event.preventDefault();
    const cleanName = fullName.trim();

    if (!cleanName) {
      onNotice("Enter your full name so the course team can identify your work.");
      return;
    }

    const { error } = await onSaveFullName(cleanName);
    if (error) {
      onNotice(error.message || "Could not save your name.");
      return;
    }

    setEditingName(false);
    onNotice("Your student name has been saved.");
  }

  return (
    <main className="dashboard-shell ">
      <section className="dashboard-welcome-banner" aria-labelledby="dashboard-welcome-title">
        <div className="dashboard-welcome-copy">
          <p className="dashboard-welcome-date">{welcomeDate}</p>
          <h2 id="dashboard-welcome-title">Welcome, {studentDisplayName}!</h2>
          <p className="dashboard-welcome-progress">
            You've finished {progress.percent}% of your weekly quiz goal!
          </p>
        </div>
        <div className="dashboard-welcome-art" aria-hidden="true">
          <img src="/dashboard-welcome-art.png" alt="" />
        </div>
      </section>

      <section className="course-header">
        <div
          className="course-cover"
          role="img"
          aria-label={`Course visual ${activeSlide + 1} of ${dashboardSlides.length}`}
        >
          {dashboardSlides.map((slide, index) => (
            <img
              key={slide}
              className={index === activeSlide ? "course-cover-slide is-active" : "course-cover-slide"}
              src={slide}
              alt=""
              aria-hidden="true"
            />
          ))}
        </div>
        <div className="course-summary">
          <p className="eyebrow">{demoMode ? "Demo mode" : "Student portal"}</p>
          <h1 className="gallant-bold">TitoGems weekly course plan</h1>
          <p className="grry">
            Weekly lessons unlock on schedule. Submit each activity and pass
            its quiz before the next week opens.
          </p>
          <div className="header-actions">
            <button type="button" className="secondary-button" onClick={onRefresh}>
              <RefreshCw size={18} aria-hidden="true" />
              {loading ? "Refreshing" : "Refresh"}
            </button>
            {!demoMode ? (
              <button type="button" className="ghost-button" onClick={onSignOut}>
                <LogOut size={18} aria-hidden="true" />
                Sign out
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {!demoMode && user ? (
        <section className="profile-panel" aria-labelledby="student-details-title">
          <div className="panel-heading">
            <span className="panel-emoji" aria-hidden="true">🧑‍🎓</span>
            <div>
              <h2 id="student-details-title">Student details</h2>
              <p className="student-email">
                <Mail size={14} aria-hidden="true" />
                <span>{user.email}</span>
              </p>
            </div>
          </div>
          <form className="profile-form" onSubmit={saveStudentName}>
            <div className={editingName ? "profile-name-controls is-editing" : "profile-name-controls"}>
              <div className="profile-name-field">
                <label htmlFor="student-full-name">Full name</label>
                <div className="input-row compact">
                  <UserRound size={18} aria-hidden="true" />
                  <input
                    id="student-full-name"
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                    disabled={!editingName}
                  />
                  {!editingName ? (
                    <button
                      type="button"
                      className="icon-button profile-edit-button"
                      onClick={() => setEditingName(true)}
                      title="Edit student name"
                      aria-label="Edit student name"
                    >
                      <Pencil size={17} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
            {editingName ? (
              <button className="secondary-button" type="submit" disabled={profileSaving}>
                <Save size={18} aria-hidden="true" />
                {profileSaving ? "Saving" : "Save name"}
              </button>
            ) : null}
          </form>
        </section>
      ) : null}

      <section className="metric-grid" aria-label="Course progress">
        <div className="metric">
          <span className="metric-emoji" aria-hidden="true">🔓</span>
          <span>Unlocked weeks</span>
          <strong>
            {openWeeks.length}/{courseWeeks.length}
          </strong>
        </div>
        <div className="metric">
          <span className="metric-emoji" aria-hidden="true">🏆</span>
          <span>Quizzes passed</span>
          <strong>
            {progress.completedCount}/{progress.totalWeeks}
          </strong>
        </div>
        <div className="metric">
          <span className="metric-emoji" aria-hidden="true">📈</span>
          <span>Cumulative score</span>
          <strong>
            {cumulativeScore.correctCount}/{cumulativeScore.totalQuestions}
          </strong>
          <small>{cumulativeScore.percent}% - correct answers out of all course questions</small>
        </div>
        <div className="metric">
          <span className="metric-emoji" aria-hidden="true">🎓</span>
          <span>Course grade</span>
          <strong>{courseGrade.complete ? `${courseGrade.percent}%` : "In progress"}</strong>
          <small>
            {courseGrade.complete
              ? `${courseGrade.emoji} ${courseGrade.label}`
              : `${courseGrade.passedCount}/${courseGrade.totalWeeks} quizzes passed`}
          </small>
        </div>
      </section>

      <div className="content-layout">
        <section className="week-pagination" aria-labelledby="week-pagination-title">
          <div className="week-pagination-heading">
            <div>
              <p className="eyebrow week-pagination-eyebrow">Course weeks</p>
              <h2 id="week-pagination-title">Choose a week</h2>
            </div>
            <span className="week-pagination-count">
              Week {activeWeek?.weekNumber || 1} of {courseWeeks.length}
            </span>
          </div>

          <div className="week-pagination-list" role="list">
            {weekAccessList.map(({ week, access }) => {
              const isSelected = week.weekNumber === activeWeek?.weekNumber;

              return (
                <button
                  key={week.id}
                  type="button"
                  className={`week-pagination-button ${access.unlocked ? "is-open" : "is-locked"} ${
                    isSelected ? "is-selected" : ""
                  }`}
                  aria-current={isSelected ? "page" : undefined}
                  title={access.unlocked ? `Open Week ${week.weekNumber}` : access.reasons.join(", ")}
                  onClick={() => setActiveWeekNumber(week.weekNumber)}
                >
                  <span className="week-pagination-number">{week.weekNumber}</span>
                  <span className="week-pagination-label">Week {week.weekNumber}</span>
                  <span className="week-pagination-status">
                    {access.unlocked ? "Open" : "Locked"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="weeks-grid" aria-label="Selected weekly lesson">
          {activeWeek && activeWeekAccess ? (
            <WeekCard
              key={activeWeek.id}
              week={activeWeek}
              access={activeWeekAccess}
              attempts={attempts}
              activitySubmission={activitySubmissions.find(
                (submission) => submission.weekNumber === activeWeek.weekNumber
              )}
              activity={courseActivities[activeWeek.weekNumber]}
              user={user}
              demoMode={demoMode}
              onOpenMaterial={onOpenMaterial}
              onStartQuiz={onStartQuiz}
              onActivitySubmitted={onActivitySubmitted}
              onNotice={onNotice}
              onOpenActivity={onOpenActivity}
            />
          ) : null}
        </section>
      </div>
    </main>
  );
}
