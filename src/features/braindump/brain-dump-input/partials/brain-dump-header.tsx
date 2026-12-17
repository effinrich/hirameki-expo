import React from "react"

// Heading only. The spoons control moved down into the composer's control row,
// and the marketing sub-heading and filler paragraph are gone.
export const BrainDumpHeader: React.FC = () => {
  return (
    <h2 id="brain-dump-heading" className="text-xl text-neutral-100">
      Brain dump
    </h2>
  )
}
