import type { Metadata } from "next";

const siteName = "Ticket Sales";

export function createMetadata(input?: {
  title?: string;
  description?: string;
}): Metadata {
  const title = input?.title ?? siteName;
  const description = input?.description ?? "Buy tickets and manage events.";

  return {
    title: input?.title ? `${title} · ${siteName}` : siteName,
    description,
    openGraph: {
      title,
      description,
      siteName,
      type: "website",
    },
  };
}

export function definePageMetadata(input?: {
  title?: string;
  description?: string;
}) {
  return async function generateMetadata() {
    return createMetadata(input);
  };
}
