import { JourneyPlannerForm } from "./_shared/ExtractedPlanner";
import "./_current.css";

export function Current() {
  return <main className="planner-current min-h-screen">
    <header className="border-b border-border px-8 py-5 font-heading text-2xl tracking-widest">ATHAR</header>
    <section className="mx-auto max-w-6xl px-5 sm:px-8 py-16">
      <p className="uppercase tracking-widest text-primary text-xs">Journey Planner</p>
      <h1 className="font-heading text-5xl my-5">Plan Your Journey</h1>
      <p className="text-muted-foreground max-w-2xl mb-20">Tell ATHAR about your visit. These preferences will be used to build a journey around your time, interests and constraints.</p>
      <JourneyPlannerForm initial={{}} />
    </section>
  </main>;
}
