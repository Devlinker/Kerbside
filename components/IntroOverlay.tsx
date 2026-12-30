"use client";

export function IntroOverlay() {
  return (
    <>
      <div className="ov t" aria-hidden="true">
        <div className="lg">
          <svg viewBox="0 0 24 24">
            <path d="M12 0c.9 6.3 5.7 11.1 12 12-6.3.9-11.1 5.7-12 12-.9-6.3-5.7-11.1-12-12C6.3 11.1 11.1 6.3 12 0z" />
          </svg>
        </div>
      </div>
      <div className="ov b" aria-hidden="true">
        <div className="lg">
          <svg viewBox="0 0 24 24">
            <path d="M12 0c.9 6.3 5.7 11.1 12 12-6.3.9-11.1 5.7-12 12-.9-6.3-5.7-11.1-12-12C6.3 11.1 11.1 6.3 12 0z" />
          </svg>
        </div>
      </div>
    </>
  );
}

