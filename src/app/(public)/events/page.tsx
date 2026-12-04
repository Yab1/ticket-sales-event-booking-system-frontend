import { EventCatalog } from "@/components/site/event-catalog";
import { events } from "@/lib/catalog";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({ title: "All events" });

export default function EventsPage() {
  return (
    <main className="pt-4">
      <EventCatalog events={events} />
    </main>
  );
}
