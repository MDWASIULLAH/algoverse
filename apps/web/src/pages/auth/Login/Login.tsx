import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUp,
  BarChart3,
  BookOpen,
  Brain,
  Home as HomeIcon,
  Info,
  Layers3,
  LogIn,
  Menu,
  Route,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import "../../../features/mastery/mastery.css";

type Feature = "concepts" | "paths" | "impact";

const features: Record<
  Feature,
  { title: string; body: string; action: string; icon: typeof Brain }
> = {
  concepts: {
    title: "23 connected concepts",
    body: "Explore the prerequisite map from variables and arrays through search, graphs and dynamic programming. Select a concept to see its evidence and next step.",
    action: "Explore concepts",
    icon: Brain,
  },
  paths: {
    title: "Evidence-backed paths",
    body: "AlgoVerse uses recorded first attempts and concept prerequisites to suggest what to practice next. Each step explains why it was chosen.",
    action: "See learning paths",
    icon: Route,
  },
  impact: {
    title: "Before and after learning",
    body: "Take a baseline assessment, practise a targeted lesson, then answer different questions covering the same concepts to compare results.",
    action: "See learning impact",
    icon: BarChart3,
  },
};

export function Login() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [feature, setFeature] = useState<Feature>("concepts");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function goToSignIn(destination = "/dashboard") {
    setBusy(true);
    setMobileMenuOpen(false);
    navigate(`/account/login?next=${encodeURIComponent(destination)}`);
  }

  const FeatureIcon = features[feature].icon;

  return (
    <main className="home-page">
      <header className={`home-nav${mobileMenuOpen ? " is-open" : ""}`}>
        <Link className="wordmark" to="/" aria-label="AlgoVerse home">
          ◈ AlgoVerse
        </Link>

        <nav id="home-mobile-navigation" aria-label="Main navigation">
          <a href="#home" onClick={() => setMobileMenuOpen(false)}>
            <HomeIcon aria-hidden="true" />
            Home
          </a>
          <a href="#about" onClick={() => setMobileMenuOpen(false)}>
            <Info aria-hidden="true" />
            About
          </a>
          <a href="#learn" onClick={() => setMobileMenuOpen(false)}>
            <BookOpen aria-hidden="true" />
            Learning
          </a>
          <Link className="mobile-nav-link" to="/account/login">
            <LogIn aria-hidden="true" />
            Log in
          </Link>
          <Link className="mobile-nav-link" to="/signup">
            <UserPlus aria-hidden="true" />
            Sign up
          </Link>
        </nav>

        <div className="home-nav-actions">
          <Link className="desktop-nav-link" to="/account/login">
            <LogIn aria-hidden="true" />
            Log in
          </Link>
          <Link className="home-signup" to="/signup">
            <UserPlus aria-hidden="true" />
            Sign up
          </Link>
        </div>

        <button
          className="home-menu-toggle"
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={
            mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="home-mobile-navigation"
        >
          {mobileMenuOpen ? (
            <X aria-hidden="true" />
          ) : (
            <Menu aria-hidden="true" />
          )}
        </button>
      </header>

      <section id="home" className="home-hero">
        <div className="home-copy">
          <p className="eyebrow">ADAPTIVE COMPETITIVE PROGRAMMING MASTERY</p>
          <h1>
            Find the weakness.
            <br />
            <span>Master the concept.</span>
          </h1>
          <p>
            Discover missing prerequisites, follow a path grounded in your
            practice, and measure your next attempt.
          </p>
          <div className="home-cta">
            <button disabled={busy} onClick={() => goToSignIn()}>
              Start learning <ArrowRight aria-hidden="true" />
            </button>
            <a href="#about">
              <Info aria-hidden="true" />
              How it works
            </a>
          </div>
        </div>
        <div className="home-visual" aria-hidden="true">
          <div className="home-visual-halo" />
          <div className="home-visual-card">
            <span>
              <Route aria-hidden="true" />
              YOUR LEARNING ROUTE
            </span>
            <strong>Binary search</strong>
            <div>Arrays → Indexing → Boundaries → Search</div>
            <i />
            <i />
            <i />
          </div>
          <div className="home-visual-orb orb-one" />
          <div className="home-visual-orb orb-two" />
        </div>
      </section>

      <section id="about" className="home-about">
        <div>
          <p className="eyebrow">
            <Info aria-hidden="true" />
            ABOUT ALGOVERSE
          </p>
          <h2>Understand the reason behind a wrong answer.</h2>
        </div>
        <p>
          AlgoVerse links practice attempts to programming concepts, checks
          their prerequisites, and explains the next lesson. The goal is a clear
          route from a mistake to better independent problem solving.
        </p>
      </section>

      <section id="learn" className="home-learn">
        <div className="home-section-head">
          <div>
            <p className="eyebrow">
              <BookOpen aria-hidden="true" />
              EXPLORE THE PLATFORM
            </p>
            <h2>Learning that responds to you.</h2>
          </div>
          <p>Select a capability to see what it does.</p>
        </div>
        <div className="feature-layout">
          <div className="feature-options">
            {(Object.keys(features) as Feature[]).map((key) => {
              const Icon = features[key].icon;
              return (
                <button
                  key={key}
                  className={feature === key ? "chosen" : ""}
                  onClick={() => setFeature(key)}
                  aria-pressed={feature === key}
                >
                  <span>
                    <Icon aria-hidden="true" />
                    {features[key].title}
                  </span>
                  <ArrowRight aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <article className="feature-detail" aria-live="polite">
            <span className="eyebrow">
              <FeatureIcon aria-hidden="true" />
              ALGOVERSE / {feature.toUpperCase()}
            </span>
            <h3>{features[feature].title}</h3>
            <p>{features[feature].body}</p>
            <button disabled={busy} onClick={() => goToSignIn("/dashboard")}>
              {features[feature].action} <ArrowRight aria-hidden="true" />
            </button>
          </article>
        </div>
      </section>

      <section className="home-demo">
        <div>
          <p className="eyebrow">
            <Layers3 aria-hidden="true" />
            TRY THE DEMONSTRATION
          </p>
          <h2>See two learners, two different routes.</h2>
          <p>
            Choose a sample learner to explore recorded evidence and
            recommendations.
          </p>
        </div>
        <div className="home-demo-actions">
          <button disabled={busy} onClick={() => goToSignIn()}>
            <span>
              <Search aria-hidden="true" />
              Explore Ada
            </span>
            <small>Search foundations</small>
          </button>
          <button disabled={busy} onClick={() => goToSignIn()}>
            <span>
              <Layers3 aria-hidden="true" />
              Explore Linus
            </span>
            <small>Stacks and recursion</small>
          </button>
        </div>
      </section>

      <footer className="home-footer">
        <span>© AlgoVerse</span>
        <a href="#home">
          <ArrowUp aria-hidden="true" />
          Back to top
        </a>
        <Link to="/signup">
          <UserPlus aria-hidden="true" />
          Sign up
        </Link>
      </footer>
    </main>
  );
}
