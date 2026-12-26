export function WelcomeSection() {
  return (
    <section
      aria-labelledby="dashboard-welcome-heading"
      className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <h2
          id="dashboard-welcome-heading"
          className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
        >
          Good morning, Admin
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Here&apos;s what&apos;s happening with your learning platform.
        </p>
      </div>

      <span className="inline-flex w-fit items-center rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground shadow-2xs">
        Mock preview data
      </span>
    </section>
  );
}
