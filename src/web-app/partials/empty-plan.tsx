import React from "react"

export const EmptyPlan: React.FC = () => {
  return (
    <section
      aria-label="Generated plan"
      className="hidden lg:block rounded-md border border-dashed border-neutral-800 px-4 py-9 text-sm text-neutral-500"
    >
      <h2 className="text-xl text-neutral-100">Plan</h2>
      <p className="mt-3 max-w-prose">
        Steps from your dump will land here. Write whatever is in your head, then break it down.
      </p>
    </section>
  )
}
