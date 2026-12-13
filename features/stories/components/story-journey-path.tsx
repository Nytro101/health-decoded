"use client";

import { useEffect, useId, useRef } from "react";

type StoryJourneyPathProps = {
  className?: string | undefined;
  markerClassName?: string | undefined;
  /** Changes whenever the story rows are reordered, so the circuit is re-measured. */
  layoutKey?: string | undefined;
};

type CircuitLayout = {
  /** Path length at which each row's bulb receives current, in row order. */
  bulbLengths: number[];
  /** Vertical positions (container pixels) paired with path lengths, for scroll mapping. */
  anchors: Array<{ length: number; y: number }>;
  /** Current cannot pass a locked story: it stops just short of that story's bulb. */
  limit: number;
  stubs: string[];
  total: number;
};

const STUB = 22;
const MOBILE_STUB = 10;
const MOBILE_QUERY = "(max-width: 60rem)";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Draws the storybook "circuit": a dashed wire that starts at the synapse under the
 * Stories sign and snakes around alternating sides of the page, touching a bulb beside
 * every story. Scrolling sends current along the wire; when it reaches a bulb, that row
 * is marked `data-powered="true"` so its bulb lights and its TV switches on; when the
 * current draws back past it, the row is marked `"false"` and both switch off again.
 */
export function StoryJourneyPath({ className, layoutKey, markerClassName }: StoryJourneyPathProps) {
  const maskId = `story-circuit-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const chargedMaskRef = useRef<SVGPathElement>(null);
  const litStubRef = useRef<SVGPathElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<SVGPathElement>(null);
  const stubRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const wireRefs = useRef<Array<SVGPathElement | null>>([]);

  useEffect(() => {
    const svg = svgRef.current;
    const container = svg?.parentElement;
    const marker = markerRef.current;
    const measure = measureRef.current;
    if (!svg || !container || !marker || !measure) return;

    const mobileQuery = window.matchMedia(MOBILE_QUERY);
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const userReducedMotion = () => container.closest('[data-reduced-motion="true"]') !== null;
    const reducedMotion = () => reducedMotionQuery.matches || userReducedMotion();

    let layout: CircuitLayout | null = null;
    let displayed = 0;
    let target = 0;
    let animationFrame = 0;
    let lastScrollY = window.scrollY;
    let lastFrameTime = 0;
    const powered = new Set<number>();

    const rows = () => Array.from(container.querySelectorAll<HTMLElement>("[data-circuit-row]"));

    const toLocal = (rect: DOMRect, containerRect: DOMRect) => ({
      bottom: rect.bottom - containerRect.top,
      left: rect.left - containerRect.left,
      right: rect.right - containerRect.left,
      top: rect.top - containerRect.top,
    });

    const lengthOf = (d: string) => {
      measure.setAttribute("d", d);
      return measure.getTotalLength();
    };

    const buildLayout = (): CircuitLayout | null => {
      const containerRect = container.getBoundingClientRect();
      const synapse = container.querySelector<HTMLElement>("[data-circuit-synapse-node]");
      const rowElements = rows();
      if (!synapse || rowElements.length === 0 || containerRect.width === 0) return null;

      const width = containerRect.width;
      const height = containerRect.height;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

      const synapseRect = toLocal(synapse.getBoundingClientRect(), containerRect);
      const sx = (synapseRect.left + synapseRect.right) / 2;
      const sy = synapseRect.bottom;
      const isMobile = mobileQuery.matches;

      const rowData = rowElements.map((row) => {
        const rect = toLocal(row.getBoundingClientRect(), containerRect);
        const bulb = row.querySelector<HTMLElement>("[data-circuit-bulb]");
        const bulbRect = bulb ? toLocal(bulb.getBoundingClientRect(), containerRect) : rect;
        const side: "left" | "right" = isMobile || row.dataset.side !== "right" ? "left" : "right";
        const terminalX = side === "right" ? bulbRect.right : bulbRect.left;
        const apexY = (bulbRect.top + bulbRect.bottom) / 2;
        const stub = isMobile ? MOBILE_STUB : STUB;
        return {
          apexX: side === "right" ? terminalX + stub : terminalX - stub,
          apexY,
          rect,
          side,
          terminalX,
        };
      });

      const stubs = rowData.map(
        (row) => `M${row.terminalX} ${row.apexY}L${row.apexX} ${row.apexY}`,
      );
      const anchors: CircuitLayout["anchors"] = [{ length: 0, y: sy }];
      const bulbLengths: number[] = [];
      let d = "";

      if (isMobile) {
        // A single rail down the left gutter, touching every bulb.
        const railX = Math.min(...rowData.map((row) => row.apexX));
        const firstSection = rowElements[0]!.closest("section") ?? rowElements[0]!;
        const firstTop = toLocal(firstSection.getBoundingClientRect(), containerRect).top;
        const turnY = Math.max(sy + 24, firstTop - 22);
        const r = Math.min(26, Math.abs(sx - railX) / 2, (turnY - sy) / 2);
        d = `M${sx} ${sy}L${sx} ${turnY - r}Q${sx} ${turnY} ${sx - r} ${turnY}L${railX + r} ${turnY}Q${railX} ${turnY} ${railX} ${turnY + r}`;
        for (const row of rowData) {
          d += `L${railX} ${row.apexY}`;
          const length = lengthOf(d);
          bulbLengths.push(length);
          anchors.push({ length, y: row.apexY });
        }
        const lastBottom = rowData[rowData.length - 1]!.rect.bottom;
        d += `L${railX} ${Math.min(height - 4, lastBottom + 48)}`;
      } else {
        const radius = clamp(width * 0.11, 72, 140);
        const gaps: number[] = rowData.map((row, index) =>
          index === 0
            ? Math.max(sy + 36, row.rect.top - 30)
            : (rowData[index - 1]!.rect.bottom + row.rect.top) / 2,
        );
        gaps.push(Math.min(height - 12, rowData[rowData.length - 1]!.rect.bottom + 44));

        const first = rowData[0]!;
        const firstDir = first.side === "right" ? 1 : -1;
        const firstInner = first.apexX - firstDir * radius;
        const corner = Math.min(30, (gaps[0]! - sy) / 2);
        d = `M${sx} ${sy}L${sx} ${gaps[0]! - corner}Q${sx} ${gaps[0]} ${sx + firstDir * corner} ${gaps[0]}L${firstInner} ${gaps[0]}`;

        rowData.forEach((row, index) => {
          const dir = row.side === "right" ? 1 : -1;
          const inner = row.apexX - dir * radius;
          const top = gaps[index]!;
          const bottom = gaps[index + 1]!;
          const reach = inner + dir * radius * 0.82;

          d += `C${reach} ${top} ${row.apexX} ${top + (row.apexY - top) * 0.42} ${row.apexX} ${row.apexY}`;
          const length = lengthOf(d);
          bulbLengths.push(length);
          anchors.push({ length, y: row.apexY });
          d += `C${row.apexX} ${row.apexY + (bottom - row.apexY) * 0.58} ${reach} ${bottom} ${inner} ${bottom}`;

          const next = rowData[index + 1];
          if (next) {
            const nextDir = next.side === "right" ? 1 : -1;
            const nextInner = next.apexX - nextDir * radius;
            const midX = (inner + nextInner) / 2;
            d += `Q${midX} ${bottom + 10} ${nextInner} ${bottom}`;
          } else {
            // A loose wire end, still waiting for the next story.
            const tailX = inner - dir * width * 0.38;
            d += `Q${(inner + tailX) / 2} ${bottom + 8} ${tailX} ${bottom - 2}`;
          }
        });
      }

      for (const wire of wireRefs.current) wire?.setAttribute("d", d);
      measure.setAttribute("d", d);
      const total = measure.getTotalLength();
      const lastAnchor = anchors[anchors.length - 1]!;
      anchors.push({ length: total, y: Math.max(lastAnchor.y + 1, height) });
      stubRef.current?.setAttribute("d", stubs.join(""));

      const firstLocked = rowElements.findIndex((row) => row.dataset.locked === "true");
      const limit =
        firstLocked >= 0 ? Math.max(0, bulbLengths[firstLocked]! - Math.min(90, STUB * 4)) : total;

      return { anchors, bulbLengths, limit, stubs, total };
    };

    const targetForScroll = (current: CircuitLayout) => {
      const containerTop = container.getBoundingClientRect().top;
      const viewport = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      // Near the bottom of the page the guide line slides to the bottom of the
      // viewport so the final bulbs always receive current.
      const endBlend = clamp(
        (window.scrollY - (maxScroll - viewport * 0.6)) / (viewport * 0.6),
        0,
        1,
      );
      const guideY = -containerTop + viewport * (0.64 + 0.36 * endBlend);

      const { anchors } = current;
      if (guideY <= anchors[0]!.y) return 0;
      for (let index = 1; index < anchors.length; index += 1) {
        const previous = anchors[index - 1]!;
        const next = anchors[index]!;
        if (guideY <= next.y) {
          const t = (guideY - previous.y) / Math.max(1, next.y - previous.y);
          return previous.length + (next.length - previous.length) * t;
        }
      }
      return current.total;
    };

    const render = () => {
      if (!layout) return;
      const { bulbLengths, stubs, total } = layout;
      chargedMaskRef.current?.setAttribute("stroke-dasharray", `${displayed} ${total + 40}`);

      const rowElements = rows();
      bulbLengths.forEach((length, index) => {
        const reached = displayed >= length - 2;
        if (reached && !powered.has(index)) {
          powered.add(index);
          rowElements[index]?.setAttribute("data-powered", "true");
        } else if (!reached && powered.has(index)) {
          // Current has drawn back past this bulb: it goes dark and the TV switches off.
          powered.delete(index);
          rowElements[index]?.setAttribute("data-powered", "false");
        }
      });
      litStubRef.current?.setAttribute(
        "d",
        stubs.filter((_, index) => powered.has(index)).join(""),
      );

      const moving = Math.abs(target - displayed) > 0.5;
      if (displayed <= 0 || displayed >= total - 1 || reducedMotion()) {
        marker.dataset.stalled = "false";
        marker.style.opacity = "0";
      } else {
        const point = (wireRefs.current[0] ?? measure).getPointAtLength(displayed);
        marker.style.opacity = "1";
        marker.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
        marker.dataset.moving = moving ? "true" : "false";
        marker.dataset.stalled = !moving && displayed >= layout.limit - 1 ? "true" : "false";
      }
    };

    const tick = (time: number) => {
      animationFrame = 0;
      if (!layout) return;
      const elapsed = Math.min(0.05, lastFrameTime ? (time - lastFrameTime) / 1000 : 1 / 60);
      const difference = target - displayed;
      if (Math.abs(difference) <= 0.5) {
        displayed = target;
        lastFrameTime = 0;
      } else {
        // Current travels at a steady pace, catching up faster when it falls far behind.
        const speed = Math.min(1100, 260 + Math.abs(difference) * 0.9);
        const step = Math.min(Math.abs(difference), speed * elapsed);
        displayed += Math.sign(difference) * step;
        lastFrameTime = time;
        animationFrame = window.requestAnimationFrame(tick);
      }
      render();
    };

    const schedule = () => {
      if (!animationFrame) animationFrame = window.requestAnimationFrame(tick);
    };

    const refresh = () => {
      layout = buildLayout();
      if (!layout) return;
      if (reducedMotion()) {
        target = layout.limit;
        displayed = layout.limit;
        render();
        return;
      }
      target = clamp(targetForScroll(layout), 0, layout.limit);
      if (displayed > layout.total) displayed = layout.total;
      schedule();
    };

    const synapse = container.querySelector<HTMLElement>("[data-circuit-synapse]");
    const stopBounce = () => synapse?.removeAttribute("data-bounce");
    synapse?.addEventListener("animationend", stopBounce);

    const onScroll = () => {
      const scrollY = window.scrollY;
      if (
        synapse &&
        scrollY > lastScrollY + 2 &&
        !synapse.hasAttribute("data-bounce") &&
        !reducedMotion()
      ) {
        synapse.setAttribute("data-bounce", "true");
      }
      lastScrollY = scrollY;
      if (!layout || reducedMotion()) return;
      target = clamp(targetForScroll(layout), 0, layout.limit);
      schedule();
    };

    let resizeFrame = 0;
    const scheduleRefresh = () => {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        refresh();
      });
    };

    const resizeObserver = new ResizeObserver(scheduleRefresh);
    resizeObserver.observe(container);
    for (const row of rows()) resizeObserver.observe(row);

    refresh();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleRefresh);
    mobileQuery.addEventListener("change", scheduleRefresh);
    reducedMotionQuery.addEventListener("change", scheduleRefresh);

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
      synapse?.removeEventListener("animationend", stopBounce);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleRefresh);
      mobileQuery.removeEventListener("change", scheduleRefresh);
      reducedMotionQuery.removeEventListener("change", scheduleRefresh);
      resizeObserver.disconnect();
    };
  }, [layoutKey]);

  return (
    <>
      <svg
        aria-hidden="true"
        className={className}
        focusable="false"
        preserveAspectRatio="none"
        ref={svgRef}
      >
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="-200"
            y="-200"
            width="10000"
            height="100000"
          >
            <path
              fill="none"
              ref={(element) => {
                chargedMaskRef.current = element;
                wireRefs.current[0] = element;
              }}
              stroke="white"
              strokeDasharray="0 100000"
              strokeLinecap="round"
              strokeWidth="14"
            />
          </mask>
        </defs>
        <path ref={measureRef} fill="none" stroke="none" />
        {/* The unpowered wire, drawn in dashes like the sketch. */}
        <path
          className="circuitWire"
          fill="none"
          ref={(element) => {
            wireRefs.current[1] = element;
          }}
          stroke="currentColor"
          strokeDasharray="9 9"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <path
          className="circuitStub"
          fill="none"
          ref={stubRef}
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
        {/* Current that has already travelled along the wire. */}
        <g mask={`url(#${maskId})`}>
          <path
            className="circuitGlow"
            fill="none"
            ref={(element) => {
              wireRefs.current[2] = element;
            }}
            strokeLinecap="round"
            strokeWidth="7"
          />
          <path
            className="circuitCharged"
            fill="none"
            ref={(element) => {
              wireRefs.current[3] = element;
            }}
            strokeLinecap="round"
            strokeWidth="2.5"
          />
          <path
            className="circuitFlow"
            fill="none"
            ref={(element) => {
              wireRefs.current[4] = element;
            }}
            strokeDasharray="3 22"
            strokeLinecap="round"
            strokeWidth="3"
          />
        </g>
        <path
          className="circuitStubLit"
          fill="none"
          ref={litStubRef}
          strokeLinecap="round"
          strokeWidth="3"
        />
      </svg>
      <span aria-hidden="true" className={markerClassName} ref={markerRef} />
    </>
  );
}
