import React, { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { courseHref } from '../catalog.js';
import { LearnerSession } from '../learning-store/LearnerSession.jsx';
import { usePlatform } from '../learning-store/usePlatform.js';
import {
  AccountControl, AccountPage, GuestImport, SignInPage, readGuestPreferences, requestGuestImport, useFieldbookTheme,
} from '../platform/account/index.jsx';
import { AdminPage } from '../platform/admin/index.jsx';
import FeedbackButton from '../platform/FeedbackButton.jsx';
import { FeaturedPaths, LearningPage, PathDetail, PathPage, PathsPage, SuggestPathPage } from '../platform/learner/index.jsx';
import { Banner } from '../platform/learner/ui.jsx';
import { AdminSidebar, GuestNote, PrimaryNav } from '../platform/Navigation.jsx';
import { platformTitle, resolvePlatformRoute } from '../platform/routes.js';
import Assessment from './Assessment.jsx';
import { DomainIndex, DomainPage, DomainSidebar } from './Catalog.jsx';
import Landing from './landing/Landing.jsx';
import { landingSection } from './landing/sections.js';
import CourseOverview from './CourseOverview.jsx';
import CourseReference from './CourseReference.jsx';
import CourseSidebar from './CourseSidebar.jsx';
import Lesson from './Lesson.jsx';
import { completedLessons } from './navigation.jsx';

const compactLayout = '(max-width: 800px)';
const drawerControls = 'a[href], button:not(:disabled), input:not(:disabled)';

function useCatalogPaths(platform, active) {
  const [paths, setPaths] = useState([]);
  const { api, configuration, accountId } = platform;
  const allowed = Boolean(configuration && (configuration.guestAccess || accountId));
  useEffect(() => {
    if (!active || !allowed) return;
    const controller = new AbortController();
    api.request('/api/paths', { signal: controller.signal, accountId }).then(data => {
      if (!controller.signal.aborted) setPaths(data.paths);
    }).catch(() => {
      if (!controller.signal.aborted) setPaths([]);
    });
    return () => controller.abort();
  }, [active, allowed, api, accountId]);
  return allowed ? paths : [];
}

export default function App({ catalog, upcoming = [] }) {
  const { courses, coursesById, domains, domainOf, resolveRoute } = catalog;
  const resolveAppRoute = useCallback(hash => resolvePlatformRoute(hash) ?? resolveRoute(hash), [resolveRoute]);
  const routeHash = useRef(window.location.hash);
  const [route, setRoute] = useState(() => resolveAppRoute(routeHash.current));
  const platform = usePlatform(catalog);
  const learnerPlatform = { ...platform, guestPreferences: readGuestPreferences(), reviewImport: requestGuestImport };
  const { learning, view, accountId, sessionUnavailable } = platform;
  const { progress, records } = view;
  const canSave = Boolean(learning && view.sync !== 'loading');
  const personalPageReady = Boolean(learning || platform.sessionReady && !sessionUnavailable);
  const needsSignIn = platform.configuration?.guestAccess === false && !platform.profile;
  const signingIn = needsSignIn || route.page === 'sign-in';
  const landing = !signingIn && route.page === 'catalog' && routeHash.current !== '#courses';
  const administrator = route.page.startsWith('admin-') && platform.profile?.roles.includes('admin');
  const paths = useCatalogPaths(platform, route.page === 'catalog' || route.page === 'overview');
  const { course, lesson, assessment } = route;
  const domain = course ? domainOf(course) : route.domain;
  const completed = course ? completedLessons(progress, course.id) : [];
  const record = course ? records[course.id] : undefined;
  const Sources = course?.Sources;
  const [menu, setMenu] = useState(false);
  const [compact, setCompact] = useState(() => window.matchMedia(compactLayout).matches);
  const drawerOpen = compact && menu && !needsSignIn;
  const { theme, setThemePreference } = useFieldbookTheme();
  const menuButton = useRef(null);
  const closeButton = useRef(null);
  const drawer = useRef(null);

  useEffect(() => {
    const media = window.matchMedia(compactLayout);
    function handleLayout() {
      setCompact(media.matches);
      if (!media.matches) setMenu(false);
    }
    media.addEventListener('change', handleLayout);
    return () => media.removeEventListener('change', handleLayout);
  }, []);

  function dismissMenu() {
    setMenu(false);
    requestAnimationFrame(() => menuButton.current?.focus({ preventScroll: true }));
  }

  useLayoutEffect(() => {
    if (!drawerOpen) return;
    const panel = drawer.current;
    const viewport = window.visualViewport;

    function fitDrawer() {
      if (!viewport) return;
      panel.style.setProperty('--drawer-height', viewport.height + 'px');
      panel.style.setProperty('--drawer-top', viewport.offsetTop + 'px');
    }

    function handleKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        dismissMenu();
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = [...panel.querySelectorAll(drawerControls)]
        .filter(control => control.getClientRects().length > 0);
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }

    fitDrawer();
    closeButton.current?.focus({ preventScroll: true });
    viewport?.addEventListener('resize', fitDrawer);
    viewport?.addEventListener('scroll', fitDrawer);
    panel.addEventListener('keydown', handleKey);
    return () => {
      viewport?.removeEventListener('resize', fitDrawer);
      viewport?.removeEventListener('scroll', fitDrawer);
      panel.removeEventListener('keydown', handleKey);
    };
  }, [drawerOpen]);

  function focusMain() {
    const previousFocus = document.activeElement;
    requestAnimationFrame(() => {
      const main = document.getElementById('main-content');
      const currentFocus = document.activeElement;
      if (currentFocus === previousFocus || !main?.contains(currentFocus)) {
        main?.focus({ preventScroll: true });
      }
    });
  }

  useEffect(() => {
    function navigate() {
      const hash = window.location.hash;
      if (routeHash.current === hash) return;
      routeHash.current = hash;
      setRoute(resolveAppRoute(hash));
      setMenu(false);
      if (landingSection(hash)) return;
      window.scrollTo({ top: 0, behavior: 'instant' });
      focusMain();
    }
    window.addEventListener('hashchange', navigate);
    // A bookmark can change after the first render and before the listener is ready.
    navigate();
    return () => window.removeEventListener('hashchange', navigate);
  }, [resolveAppRoute]);
  useLayoutEffect(() => {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [landing, theme]);
  useLayoutEffect(() => {
    const id = landingSection(routeHash.current);
    if (!landing || !id) return;
    const section = document.getElementById(id);
    if (!section || section.contains(document.activeElement)) return;
    section.focus({ preventScroll: true });
    section.scrollIntoView();
  }, [landing, route]);
  useEffect(() => {
    if (lesson && canSave) learning.visit(course.id, lesson.id);
  }, [course, lesson, learning, canSave]);
  useEffect(() => {
    const suffix = { sources: ' Sources', reference: ' Reference' }[route.page] ?? '';
    const title = signingIn ? 'Sign in' : lesson?.title ?? assessment?.title ?? (course ? course.title + suffix : route.domain?.title ?? platformTitle(route.page));
    document.title = title ? title + ' | Fieldbook' : 'Fieldbook';
  }, [course, lesson, assessment, route.page, route.domain, signingIn]);

  function saveScore(item, score, answers) {
    learning?.saveScore(course.id, item.id, { ...score, revision: item.revision ?? 1 }, answers);
  }

  function setLessonComplete(lessonId, complete) {
    if (canSave && completed.includes(lessonId) !== complete) {
      learning.setComplete(course.id, lessonId, complete);
    }
  }
  function closeMenuOnSelect() {
    if (!drawerOpen) return;
    setMenu(false);
    focusMain();
  }

  return (
    <>
      <a
        className="skip-link"
        inert={drawerOpen}
        href="#main-content"
        onClick={event => {
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Skip to content
      </a>
      {landing ? <Landing {...{ catalog, upcoming, platform, theme, setThemePreference }} hash={routeHash.current}>
        {paths.length > 0 && <FeaturedPaths platform={learnerPlatform} catalog={catalog} paths={paths} />}
      </Landing> : <div className={'layout' + (drawerOpen ? ' menu-open' : '') + (needsSignIn ? ' platform-auth' : '')}>
        <header className="workspace-bar" inert={drawerOpen}>
          {!needsSignIn && <button
            type="button"
            className="menu-toggle"
            ref={menuButton}
            aria-label="Open navigation"
            aria-controls="course-sidebar"
            aria-expanded={drawerOpen}
            onClick={() => setMenu(true)}
          >
            <Menu size={22} aria-hidden="true" />
          </button>}
          <div className="workspace-controls">
            <button
              type="button"
              className="theme-toggle"
              role="switch"
              aria-label="Dark mode"
              aria-checked={theme === 'dark'}
              onClick={() => setThemePreference(theme === 'dark' ? 'light' : 'dark')}
            >
              <span className="theme-track" aria-hidden="true">
                <span className="theme-thumb">{theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}</span>
              </span>
            </button>
            {!signingIn && <AccountControl platform={platform} hash={routeHash.current} />}
          </div>
        </header>
        <div className="sidebar-backdrop" aria-hidden="true" onClick={dismissMenu} />
        {!needsSignIn && <div className="sidebar-drawer" ref={drawer}
          role={drawerOpen ? 'dialog' : undefined} aria-modal={drawerOpen || undefined}
          aria-label={drawerOpen ? (course ? 'Course navigation' : administrator ? 'Administration navigation' : 'Domain navigation') : undefined}
          inert={compact && !drawerOpen}>
          <button type="button" className="drawer-close button" aria-label="Close navigation"
            ref={closeButton} onClick={dismissMenu}><X size={19} aria-hidden="true" /></button>
          {course
            ? <CourseSidebar
                key={course.id}
                route={route}
                domain={domain}
                activeLesson={course.lessonsById.get(record?.lastLesson)}
                completed={completed}
                menu={drawerOpen}
                onSelect={closeMenuOnSelect}
              />
            : administrator ? <AdminSidebar route={route} onSelect={closeMenuOnSelect} />
              : <DomainSidebar domains={domains} activeDomain={domain} progress={progress} onSelect={closeMenuOnSelect}
                primaryNav={<PrimaryNav platform={platform} route={route} onSelect={closeMenuOnSelect} />}
                footer={<GuestNote platform={platform} hash={signingIn ? route.query.get('return') : routeHash.current}
                  onSelect={closeMenuOnSelect} />} />}
        </div>}
        <main id="main-content" className="main" tabIndex={-1} inert={drawerOpen}>
          {sessionUnavailable && <Banner title="Couldn’t verify your session" tone="warning"
            actions={<button className="button" type="button" onClick={platform.retry}>Retry</button>}>
            Your saved progress will be available when your session can be verified.
          </Banner>}
          {signingIn ? <SignInPage platform={platform} returnHash={route.page === 'sign-in' ? route.query.get('return') : routeHash.current} />
            : <LearnerSession key={accountId ?? (learning ? 'guest' : 'unverified')} privateStorage={accountId || !learning}>
            {route.page === 'account' && personalPageReady && <AccountPage platform={platform} catalog={catalog} />}
            {(route.page === 'learning' || route.page === 'learning-history') && personalPageReady &&
              <LearningPage key={routeHash.current} platform={learnerPlatform} catalog={catalog} historyOnly={route.page === 'learning-history'} />}
            {route.page === 'paths' && <PathsPage key={routeHash.current} platform={learnerPlatform} catalog={catalog} />}
            {route.page === 'path' && <PathPage key={route.slug} platform={learnerPlatform} catalog={catalog} slug={route.slug} />}
            {route.page === 'suggest-path' && <SuggestPathPage platform={learnerPlatform} catalog={catalog} />}
            {route.page.startsWith('admin-') && <AdminPage platform={platform} catalog={catalog} route={route}
              renderPathPreview={path => <PathDetail platform={learnerPlatform} catalog={catalog} path={path} preview={{ banner: false }} />} />}
            {route.page === 'catalog' && <DomainIndex domains={domains} courses={courses} progress={progress} records={records}
              snapshot={view.snapshot} feedbackAction={<FeedbackButton platform={platform} />}>
              {paths.length > 0 && <FeaturedPaths platform={learnerPlatform} catalog={catalog} paths={paths} />}
            </DomainIndex>}
            {route.page === 'domain' && <DomainPage key={domain.id} domain={domain} progress={progress} records={records} />}
            {route.page === 'overview' && <CourseOverview key={course.id} course={course} domain={domain} coursesById={coursesById}
              completed={completed} record={record} accountId={accountId} reset={canSave ? learning.reset : undefined}
              paths={paths.filter(path => path.courseIds.includes(course.id))} snapshot={view.snapshot?.courses[course.id]}
              feedbackAction={<FeedbackButton platform={platform} course={course} />} />}
            {route.page === 'reference' && <CourseReference key={course.id} course={course} />}
            {assessment && <Assessment key={course.id + '/' + assessment.id} course={course} assessment={assessment}
              score={record?.scores?.[assessment.id]} onScore={saveScore} canSave={canSave}
              setLessonComplete={setLessonComplete} />}
            {route.page === 'sources' && (
              <Suspense fallback={<p role="status">Loading sources…</p>}>
                <Sources />
              </Suspense>
            )}
            {lesson && (
              <Lesson
                key={courseHref(course, lesson)}
                course={course}
                lesson={lesson}
                initialSection={route.section}
                completed={completed.includes(lesson.id)}
                setLessonComplete={setLessonComplete}
                theme={theme}
                scores={record?.scores}
                onScore={saveScore}
                canSave={canSave}
                feedbackAction={<FeedbackButton platform={platform} course={course} lesson={lesson} />}
              />
            )}
          </LearnerSession>}
        </main>
      </div>}
      <GuestImport platform={platform} />
    </>
  );
}
