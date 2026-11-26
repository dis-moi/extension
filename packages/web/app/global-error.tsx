'use client';

import React, { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';
import NextError from 'next/error';

/**
 * The last boundary: a render error that no segment caught.
 *
 * Next catches these before Sentry sees them, so the report has to be made
 * here by hand. What renders is deliberately bare — this runs when the
 * layout itself failed, and pulling the chrome of the site back in would
 * risk failing a second time with nothing left to show.
 */
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    Sentry.captureException(error, { tags: { boundary: 'global-error' } });
  }, [error]);

  return (
    <html lang="fr">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
