"use client";

// Last-resort error page when the root layout itself fails. It replaces the whole document, so it
// cannot rely on the site layout or fonts.
import "./globals.css";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-start justify-center gap-6 bg-mist px-5 text-ink md:px-16">
        <h1 className="text-h1 font-light">Something went wrong.</h1>
        <p className="max-w-xl text-body-lg text-dusk">
          It’s our fault, not yours. Please try again in a moment.
        </p>
        <button
          type="button"
          onClick={reset}
          className="rounded-button bg-ink px-6 py-4 text-body font-medium text-white"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
