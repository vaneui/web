'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, IconButton, Row, Text } from '@vaneui/ui';
import { Pause, Play } from 'lucide-react';
import { cameraBetween, type Camera } from '../../lib/blueprint/geometry';
import { usePrefersReducedMotion } from '../landing/Reveal';
import { Figure, inWords, placed, squared } from './Figure';
import { ReportCard } from './ReportCard';
import { useRedraw } from './useRedraw';
import { placeOf, planZoom, squaresOf, STOPS, viewOf, type Zoom } from './zoom';

/** How long the camera moves to a stop, and stays there, in ms */
const MOVE = 1500;
const HOLD = 2600;
const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);

/**
 * The landing's drawing: a camera goes from the whole card into its corner, its padding, its text and
 * its buttons, and draws the sizes at each stop. It plays while it is on the screen; Pause or a stop's
 * button ends that. The camera moves the card and the squares of the paper without rendering; between
 * two moves nothing runs but one timer.
 */
export function ZoomDrawing() {
  const reduced = usePrefersReducedMotion();
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const [at, setAt] = useState(0);
  const [moving, setMoving] = useState(false);
  const [seen, setSeen] = useState(false);
  // null until the visitor presses Pause, Play or a stop: until then it plays, unless they asked for less motion
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [said, setSaid] = useState('');
  const paused = userPaused ?? reduced;
  const running = !paused && seen && !moving && zoom !== null;

  const figure = useRef<HTMLElement>(null);
  const view = useRef<SVGRectElement>(null);
  const camera = useRef<Camera | null>(null);

  // A new size of the drawing: the stops are laid out again, and the camera is at the current one at once
  useRedraw(figure, useCallback((el, subject) => {
    setZoom(planZoom(el, subject));
    setMoving(false);
  }, []));

  // On the screen, in a tab that shows. Out of sight it rests at its stop
  useEffect(() => {
    const el = figure.current;
    if (!el) return;
    let inView = false;
    const tell = () => {
      const now = inView && !document.hidden;
      setSeen(now);
      if (!now) setMoving(false);
    };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; tell(); }, { threshold: 0.4 });
    observer.observe(el);
    document.addEventListener('visibilitychange', tell);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', tell);
    };
  }, []);

  // The camera: in one jump, or in MOVE ms from wherever it is
  useLayoutEffect(() => {
    if (!zoom) return;
    const look = (to: Camera) => {
      camera.current = to;
      figure.current?.querySelector<HTMLElement>('[data-blueprint-subject]')?.style.setProperty('transform', placed(placeOf(to, zoom)));
      if (figure.current) Object.assign(figure.current.style, squared(squaresOf(to, zoom)));
      for (const [name, value] of Object.entries(viewOf(to, zoom))) view.current?.setAttribute(name, String(value));
    };
    const target = zoom.stops[at].camera;
    const from = camera.current;
    if (!moving || !from) {
      look(target);
      return;
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, (now - start) / MOVE);
      look(cameraBetween(from, target, ease(Math.max(0, progress))));
      if (progress < 1) frame = requestAnimationFrame(step);
      else setMoving(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [zoom, at, moving]);

  const go = useCallback((stop: number) => {
    setAt(stop);
    setMoving(!reduced);
  }, [reduced]);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => go((at + 1) % STOPS.length), HOLD);
    return () => clearTimeout(timer);
  }, [running, at, go]);

  const choose = (stop: number) => {
    setUserPaused(true);
    if (stop !== at) go(stop);
    setSaid(zoom ? `${STOPS[stop]}: ${inWords(zoom.stops[stop].sizes)}` : STOPS[stop]);
  };
  const playPause = () => {
    setUserPaused(!paused);
    // Pause in the middle of a move ends it at the stop it was on its way to
    if (!paused) setMoving(false);
    setSaid(paused ? 'Playing' : 'Paused');
  };

  return (
    <>
      <Figure ref={figure} name="zoom" className="bp-figure--zoom" width={[20.25, 17]} sheet={zoom && !moving ? zoom.stops[at].sheet : null}
              component={<ReportCard/>}>
        {zoom && (
          <svg data-blueprint-map aria-hidden="true" className="bp-map" viewBox={zoom.map.viewBox}
               style={{ width: zoom.map.wide, padding: zoom.map.pad }}>
            <path d={zoom.map.d}/>
            <rect ref={view} rx="2"/>
          </svg>
        )}
        <Text srOnly as="figcaption">
          Card md, drawn from the whole card into its details{zoom && `. ${inWords(zoom.stops.flatMap(stop => stop.sizes))}`}.
        </Text>
      </Figure>

      <Row xs flexWrap borderT role="group" aria-label="Drawing" data-blueprint-controls className="px-8 py-4 max-tablet:px-6 max-mobile:px-4">
        <IconButton ghost secondary pill onClick={playPause} aria-label={paused ? 'Play' : 'Pause'}>
          {paused ? <Play aria-hidden="true"/> : <Pause aria-hidden="true"/>}
        </IconButton>
        {STOPS.map((stop, i) => (
          <Button key={stop} pill filled={i === at} aria-current={i === at ? 'step' : undefined} onClick={() => choose(i)}>
            {stop}
          </Button>
        ))}
        {/* How long the camera stays at this stop, while it plays */}
        <div aria-hidden="true" className="lp-track ml-6 max-mobile:hidden">
          {running && <div key={at} className="lp-progress" style={{ '--lp-step': `${HOLD}ms` } as React.CSSProperties}/>}
        </div>
        {/* Screen readers do not announce a focused button's new name, or what a stop shows */}
        <Text srOnly as="span" role="status">{said}</Text>
      </Row>
    </>
  );
}
