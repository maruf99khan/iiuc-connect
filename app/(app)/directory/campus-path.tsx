"use client";

import { useEffect, useRef } from "react";
import { GraduationCap, BookOpen, BriefcaseBusiness } from "lucide-react";

const path = "M-15 249 Q30 193 100 174 C203 156 180 24 325 62 S395 244 503 186 Q580 138 621 55";

export function CampusPath() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let visible = false;
    const sync = () => { el.dataset.live = String(visible && !document.hidden); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={ref} className="campus-path" aria-hidden="true">
      <svg viewBox="0 0 600 300" preserveAspectRatio="none" fill="none" stroke="currentColor">
        <path opacity=".55" strokeDasharray="3 5" d="M-35 118 Q72 -32 325 62 T655 105 M-55 254 Q86 124 220 173 T584 143 M100 174 Q270 46 503 186"/>
        <path strokeWidth="1.3" d={path}/>
        <path className="campus-spark" pathLength="100" d={path}/>
        <circle fill="currentColor" cx="204" cy="114" r="3"/>
        <circle fill="currentColor" cx="420" cy="145" r="3"/>
        <circle fill="currentColor" cx="559" cy="123" r="3"/>
        <circle fill="currentColor" cx="32" cy="58" r="2"/>
      </svg>
      <span><BookOpen /></span>
      <span><GraduationCap /></span>
      <span><BriefcaseBusiness /></span>
    </div>
  );
}
