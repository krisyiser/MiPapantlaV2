"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function AppLoader() {
  const pathname = usePathname();
  const [initialLoading, setInitialLoading] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [shouldRender, setShouldRender] = useState(true);

  // Initial load fade out
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 4200);
    return () => clearTimeout(timer);
  }, []);

  // Track pathname changes to stop transition loader
  useEffect(() => {
    // Small delay to allow the new page to render smoothly
    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, 450);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Global link click interceptor
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest("a");

      if (anchor) {
        const href = anchor.getAttribute("href");
        const targetAttr = anchor.getAttribute("target");

        // Only intercept internal links that don't open in a new tab
        if (
          href &&
          (href.startsWith("/") || href.startsWith(window.location.origin)) &&
          !href.startsWith("/#") &&
          !href.includes("#") &&
          targetAttr !== "_blank" &&
          !e.defaultPrevented &&
          e.button === 0 && // Left click only
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey
        ) {
          // Resolve full path to check if we are navigating to a new route
          const targetUrl = new URL(href, window.location.origin);
          const currentUrl = new URL(window.location.href);
          
          if (targetUrl.pathname !== currentUrl.pathname) {
            setIsTransitioning(true);
          }
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);
    return () => {
      document.removeEventListener("click", handleAnchorClick);
    };
  }, []);

  // Control rendering to optimize DOM footprint when fully idle
  const active = initialLoading || isTransitioning;

  useEffect(() => {
    if (active) {
      setShouldRender(true);
    } else {
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 500); // Wait for fade-out animation
      return () => clearTimeout(timer);
    }
  }, [active]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#0f172a] transition-all duration-500 ease-in-out ${
        active ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      <div className="flex flex-col items-center gap-6">
        {initialLoading ? (
          <div className="flex flex-col items-center gap-4">
            <img
              src="/icons/splash-logo.svg"
              alt="MiPapantla Logo"
              className="w-56 h-56 object-contain"
            />
            <img
              src="/icons/mipapantla.svg"
              alt="MiPapantla Text"
              className="w-64 object-contain brightness-0 invert"
            />
          </div>
        ) : (
          <div className="transition-loader-container">
            <div className="spin-loader">
              <div className="circle" />
              <div className="circle" />
              <div className="circle" />
              <div className="circle" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
