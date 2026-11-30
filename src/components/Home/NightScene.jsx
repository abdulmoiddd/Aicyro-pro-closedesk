"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { Moon, Sunrise } from "lucide-react";

const TIMELINE_STEPS = [
  {
    id: 1,
    time: "9:47 PM",
    tag: "Plumbing · Drain backup",
    leadName: "Plumbing Lead",
    message:
      "Kitchen sink is backing up into the dishwasher. Can someone come out tonight?",
    lossAmount: "$300",
    stamp: "GONE. NO REPLY.",
    competitor: "Hired the first business that answered.",
    tabsOpen: "Your form is the only thing awake.",
  },
  {
    id: 2,
    time: "10:30 PM",
    tag: "HVAC · AC not cooling",
    leadName: "HVAC Lead",
    message:
      "AC just stopped blowing cold and it's 88 inside. Do you do after-hours calls?",
    lossAmount: "$740",
    stamp: "GONE. NO REPLY.",
    competitor: "Hired the first business that answered.",
    tabsOpen: "Your form is the only thing awake.",
  },
  {
    id: 3,
    time: "11:26 PM",
    tag: "Water heater · Leaking tank",
    leadName: "Water Heater Lead",
    message:
      "Water heater is leaking all over the garage floor. Are you open?",
    lossAmount: "$850",
    stamp: "GONE. NO REPLY.",
    competitor: "Hired the first business that answered.",
    tabsOpen: "Your form is the only thing awake.",
  },
  {
    id: 4,
    time: "1:03 AM",
    tag: "Emergency · Burst pipe",
    leadName: "Emergency Lead",
    message:
      "A pipe burst under the bathroom and water is coming through the ceiling. Please tell me someone's there.",
    lossAmount: "$1,500",
    stamp: "GONE. NO REPLY.",
    competitor: "Hired the first business that answered.",
    tabsOpen: "Your form is the only thing awake.",
  },
];

const MORNING = TIMELINE_STEPS.length; // index of the 7:02 AM entry
const NIGHTS_PER_MONTH = 2;
const amountOf = (s) => Number(s.replace(/[^0-9]/g, ""));
const lossUpTo = (index) =>
  TIMELINE_STEPS.slice(0, Math.min(index + 1, TIMELINE_STEPS.length)).reduce(
    (sum, step) => sum + amountOf(step.lossAmount),
    0,
  );
const nightTotal = lossUpTo(TIMELINE_STEPS.length - 1);
const money = (n) => `-$${Math.round(n).toLocaleString("en-US")}`;
const plainMoney = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

// "Plumbing · Drain backup" is shown as two facts, the place over the job.
const splitTag = (tag) => tag.split(" · ");

export default function NightScene() {
  // Without script (or with reduced motion) the whole night shows at once.
  const [active, setActive] = useState(MORNING);
  const [shown, setShown] = useState(lossUpTo(MORNING));
  const entryRefs = useRef([]);
  const shownRef = useRef(shown);
  const totalRef = useRef(null);
  const barRef = useRef(null);

  // As each entry crosses the middle of the screen, the night moves on to it.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = null;

    const updateActiveFromScroll = () => {
      rafId = null;
      const triggerY = window.innerHeight * 0.55;
      let nextActive = -1;

      for (let i = 0; i < entryRefs.current.length; i++) {
        const el = entryRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          nextActive = i;
        }
      }

      setActive((prev) => (prev === nextActive ? prev : nextActive));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateActiveFromScroll);
      }
    };

    // Sync immediately on mount so mid-page refreshes don't flash wrong state
    updateActiveFromScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // The overnight total counts toward its new value without 60fps React re-renders.
  useEffect(() => {
    const target = lossUpTo(active);
    const controls = animate(shownRef.current, target, {
      duration: 0.75,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        shownRef.current = v;
        if (totalRef.current) {
          totalRef.current.textContent = money(v);
        }
      },
      onComplete: () => {
        shownRef.current = target;
        setShown(target);
      },
    });
    return () => controls.stop();
  }, [active]);

  const isMorning = active >= MORNING;
  const progress = Math.max(0, active + 1) / (MORNING + 1);

  return (
    <section id="night" className="night">
      <div className="wrap night__grid">
        {/* ============ the pinned side: the claim and the running cost ============ */}
        <div className="night__pin">
          <h2 data-reveal>
            Your next customer isn&apos;t waiting until morning.
            <span className="h-second">And neither is your competitor.</span>
          </h2>
          <p className="lead" data-reveal style={{ "--i": 1 }}>
            When a pipe bursts at midnight, homeowners hire the first business
            that answers. Scroll through one night on your website.
          </p>

          <div className="night__meter" data-reveal style={{ "--i": 2 }}>
            <div className="night__total" aria-live="polite">
              <span ref={totalRef} className="num">
                {money(shown)}
              </span>
              <small>Lost overnight</small>
            </div>

            <div className="night__clock">
              <div className="night__clock-ends">
                <span>
                  <Moon aria-hidden="true" /> 9:47 PM
                </span>
                <span>
                  7:02 AM <Sunrise aria-hidden="true" />
                </span>
              </div>
              <div className="night__bar" aria-hidden="true">
                <i
                  ref={barRef}
                  style={{
                    transform: `scaleX(${progress})`,
                    transition: "transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)",
                    willChange: "transform",
                  }}
                />
              </div>
            </div>
          </div>

          <p className="night__month" data-reveal style={{ "--i": 3 }}>
            {NIGHTS_PER_MONTH} nights like this a month is{" "}
            <strong>{plainMoney(nightTotal * NIGHTS_PER_MONTH)}</strong>. Over a
            year,{" "}
            <strong>{plainMoney(nightTotal * NIGHTS_PER_MONTH * 12)}</strong>.
          </p>
        </div>

        {/* ============ the scrolling side: the night, entry by entry ============ */}
        <ol className="night__log" aria-label="Four overnight leads">
          {TIMELINE_STEPS.map((step, i) => {
            const [place, job] = splitTag(step.tag);
            return (
              <li
                key={step.id}
                ref={(el) => {
                  entryRefs.current[i] = el;
                }}
                data-step={i}
                className={`night__entry ${active >= i ? "is-lit" : ""}`}
              >
                <time className="night__time">{step.time}</time>

                <div className="night__body">
                  <p className="night__where">
                    <b>{place}</b>
                    <span>{job}</span>
                  </p>

                  <p className="night__bubble">{step.message}</p>
                  <p className="night__tabs">{step.tabsOpen}</p>

                  <div className="night__outcome">
                    <div>
                      <span className="night__stamp">{step.stamp}</span>
                      <span className="night__who">{step.competitor}</span>
                    </div>
                    <div className="night__loss">
                      <small>Ticket value</small>
                      <b className="num">{step.lossAmount}</b>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}

          {/* 7:02 AM: the morning after */}
          <li
            ref={(el) => {
              entryRefs.current[MORNING] = el;
            }}
            data-step={MORNING}
            className={`night__entry night__entry--dawn ${isMorning ? "is-lit" : ""}`}
          >
            <time className="night__time">7:02 AM</time>
            <div className="night__body">
              <p className="night__where">
                <b>You wake up. 0 missed calls.</b>
              </p>
              <p className="night__morning">
                All {TIMELINE_STEPS.length} homeowners hired someone else hours
                ago. Your phone never rang, because people with an emergency
                don&apos;t leave voicemails.
              </p>
              <div className="night__answer">
                <strong>
                  CloseDesk answers in about a second, qualifies the job, and
                  books it while you sleep.
                </strong>
                <p>
                  Example night. Ticket values are based on typical repair
                  prices, not client data.
                </p>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}