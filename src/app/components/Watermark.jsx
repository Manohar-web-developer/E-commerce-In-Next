'use client';

import React, { useEffect, useRef } from 'react';

const DEVELOPER_NAME = 'Manohar Choudhary';
const GITHUB_URL = 'https://github.com/Manohar-web-developer';

export default function Watermark() {
  const containerRef = useRef(null);

  useEffect(() => {
    const target = containerRef.current;
    if (!target) return;

    // Function to enforce visibility & existence
    const enforceWatermark = () => {
      if (!target) return;
      
      // Enforce visible display styles
      if (target.style.display === 'none') {
        target.style.setProperty('display', 'flex', 'important');
      }
      if (target.style.visibility === 'hidden') {
        target.style.setProperty('visibility', 'visible', 'important');
      }
      if (target.style.opacity === '0' || parseFloat(target.style.opacity) < 0.2) {
        target.style.setProperty('opacity', '1', 'important');
      }
      if (target.style.pointerEvents === 'none') {
        target.style.setProperty('pointer-events', 'auto', 'important');
      }

      // Check if detached from DOM
      if (!document.body.contains(target)) {
        document.body.appendChild(target);
      }
    };

    // MutationObserver to watch attribute or node changes
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes' || mutation.type === 'childList') {
          enforceWatermark();
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'hidden'],
    });

    // Heartbeat check every 2 seconds
    const interval = setInterval(enforceWatermark, 2000);

    return () => {
      observer.disconnect();
      clearInterval(interval);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="dev-watermark-guard"
      className="dev-watermark-container fixed bottom-4 right-4 z-[999999] flex items-center gap-2 px-3.5 py-2 rounded-full bg-stone-900/90 hover:bg-black text-white text-xs font-medium tracking-wide shadow-2xl backdrop-blur-md border border-amber-500/30 hover:border-amber-400 transition-all duration-300 cursor-pointer select-none group"
      style={{
        display: 'flex',
        visibility: 'visible',
        opacity: 1,
        pointerEvents: 'auto',
      }}
    >
      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-stone-200 group-hover:text-white text-xs no-underline"
        title={`Developed by ${DEVELOPER_NAME} - Click to visit GitHub`}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
        
        <span className="font-normal text-stone-400">Developed by</span>
        <span className="font-semibold text-amber-400 group-hover:underline decoration-amber-400 underline-offset-2">
          {DEVELOPER_NAME}
        </span>

        <svg
          className="w-4 h-4 ml-0.5 fill-current text-stone-300 group-hover:text-amber-400 transition-colors"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      </a>
    </div>
  );
}
