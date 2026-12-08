import { ArrowRight, BookOpenCheck, CalendarClock, CheckCircle2, LockKeyhole } from "lucide-react";
import {
  COURSE_PRICE_KOBO,
  PASSING_SCORE,
  UNLOCK_INTERVAL_DAYS,
  courseWeeks,
  formatCurrency,
} from "../lib/coursePlan";

export default function LandingPage({ onGetStarted }) {
  return (
    <main className="landing-page">
      <header className="landing-nav">
        <a className="landing-brand" href="#top" aria-label="TitoGems home">
          <img src="/titogems-logo.jpeg" alt="" />
          <span>TitoGems</span>
        </a>

        <nav className="landing-links" aria-label="Main navigation">
          <a href="#journey">The journey</a>
          <a href="#how-it-works">How it works</a>
          <a href="#topics">Topics</a>
          <a href="#pricing">Pricing</a>
        </nav>

        <button type="button" className="landing-nav-button" onClick={onGetStarted}>
          Get started
        </button>
      </header>

      <section className="landing-hero" id="top">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow">A guided course for intentional growth</p>
          <h1>
            Discover who you are.
            <span>Build who you want to become.</span>
          </h1>
          <p className="landing-hero-lede">
            A six-week journey through self-discovery, mindset transformation,
            confidence, habits, goals, and purposeful action.
          </p>
          <div className="landing-hero-actions">
            <button type="button" className="landing-primary-button" onClick={onGetStarted}>
              Start your journey
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <a className="landing-text-link" href="#journey">
              Explore the course
            </a>
          </div>
          <div className="landing-hero-stats" aria-label="Course highlights">
            <span><strong>{courseWeeks.length}</strong> weeks</span>
            <span><strong>{PASSING_SCORE}%</strong> pass mark</span>
            <span><strong>{UNLOCK_INTERVAL_DAYS}</strong>-day unlocks</span>
          </div>
        </div>

        <div className="landing-hero-art" aria-hidden="true">
          <div className="landing-art-glow" />
          <img src="/landing-hero-students.jpg" alt="Students carrying books and a laptop" />
          <span className="landing-art-note landing-art-note-top">Learn with intention</span>
          <span className="landing-art-note landing-art-note-bottom">Your life is your brand.</span>
        </div>
      </section>

      <section className="landing-section landing-intro" id="journey">
        <div className="landing-section-heading">
          <p className="landing-eyebrow">The TitoGems journey</p>
          <h2>Take time to reflect, learn, and grow.</h2>
        </div>
        <p>
          This course is designed to help you understand yourself better,
          challenge limiting beliefs, build confidence, develop productive
          habits, set meaningful goals, and take purposeful action toward the
          life you want to create.
        </p>
      </section>

      <section className="landing-section landing-how-it-works" id="how-it-works">
        <div className="landing-section-heading">
          <p className="landing-eyebrow">How it works</p>
          <h2>A steady rhythm for real progress.</h2>
        </div>
        <div className="landing-process-grid">
          <article>
            <span className="landing-process-icon"><BookOpenCheck size={20} aria-hidden="true" /></span>
            <strong>Learn each week</strong>
            <p>Read the lesson guide, watch the video, and make space to reflect.</p>
          </article>
          <article>
            <span className="landing-process-icon"><CheckCircle2 size={20} aria-hidden="true" /></span>
            <strong>Pass the quiz</strong>
            <p>Complete the weekly quiz with at least {PASSING_SCORE}% before moving ahead.</p>
          </article>
          <article>
            <span className="landing-process-icon"><CalendarClock size={20} aria-hidden="true" /></span>
            <strong>Return every {UNLOCK_INTERVAL_DAYS} days</strong>
            <p>Each new week opens on schedule after the previous week is complete.</p>
          </article>
          <article>
            <span className="landing-process-icon"><LockKeyhole size={20} aria-hidden="true" /></span>
            <strong>Build your record</strong>
            <p>Your quiz scores accumulate toward your final course result.</p>
          </article>
        </div>
      </section>

      <section className="landing-section landing-topics" id="topics">
        <div className="landing-section-heading">
          <p className="landing-eyebrow">Six weeks of focused growth</p>
          <h2>One step at a time, from identity to action.</h2>
        </div>
        <div className="landing-topic-list">
          {courseWeeks.map((week) => (
            <div className="landing-topic" key={week.id}>
              <span>{String(week.weekNumber).padStart(2, "0")}</span>
              <strong>{week.title}</strong>
              <p>{week.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-cta" id="pricing">
        <div>
          <p className="landing-eyebrow">Ready to begin?</p>
          <h2>Your growth is your responsibility.</h2>
          <p>Build it intentionally with the TitoGems course.</p>
        </div>
        <div className="landing-cta-action">
          <strong>{formatCurrency(COURSE_PRICE_KOBO)}</strong>
          <span>One-time course enrollment</span>
          <button type="button" className="landing-primary-button" onClick={onGetStarted}>
            Get started
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </section>

      <footer className="landing-footer">
        <span>TitoGems</span>
        <span>Your life is your brand. Build it intentionally.</span>
      </footer>
    </main>
  );
}
