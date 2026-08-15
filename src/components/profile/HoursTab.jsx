import OpenWindowPanel from "@/components/artist/OpenWindowPanel";
import ActiveWindowCard from "@/components/artist/ActiveWindowCard";
import IntentList from "@/components/artist/IntentList";
import VisitRequestList from "@/components/artist/VisitRequestList";
import AvailabilityManager from "@/components/artist/AvailabilityManager";
import { CalendarDays } from "lucide-react";

export default function HoursTab({ user, studios, windows, onChange }) {
  if (studios.length === 0) {
    return (
      <div className="text-center py-10">
        <CalendarDays className="w-8 h-8 text-stone-300 mx-auto mb-2" />
        <p className="text-sm text-stone-500">Add a studio to manage your opening hours.</p>
      </div>
    );
  }

  const windowFor = (studioId) => windows.find((w) => w.studio_id === studioId);

  return (
    <div className="space-y-7">
      <section>
        <h2 className="font-semibold text-stone-900 mb-3">Open now</h2>
        <div className="space-y-4">
          {studios.map((s) => {
            const win = windowFor(s.id);
            return (
              <div key={s.id} className="space-y-2">
                <h3 className="text-sm font-medium text-stone-700">{s.name}</h3>
                {win ? (
                  <>
                    <ActiveWindowCard win={win} studio={s} onClose={onChange} />
                    <IntentList windowId={win.id} />
                  </>
                ) : (
                  <OpenWindowPanel studio={s} onOpened={onChange} />
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="font-semibold text-stone-900 mb-1">Visit requests</h2>
        <p className="text-sm text-stone-500 mb-3">Incoming requests to book a time at your studio.</p>
        <VisitRequestList artistUserId={user.id} />
      </section>

      <section>
        <h2 className="font-semibold text-stone-900 mb-1">Published hours</h2>
        <p className="text-sm text-stone-500 mb-3">Publish times you're available so visitors can request a visit.</p>
        <AvailabilityManager studios={studios} />
      </section>
    </div>
  );
}