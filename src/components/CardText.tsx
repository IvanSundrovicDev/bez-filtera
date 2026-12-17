import { Fragment, type ReactNode } from 'react'

/** Pretvara oznaku ______ u vizualnu prazninu za nadopunu. */
export function renderCardText(text: string): ReactNode {
  const parts = text.split('______')
  if (parts.length === 1) return text
  return parts.map((part, index) => (
    <Fragment key={index}>
      {part}
      {index < parts.length - 1 ? (
        <span
          aria-label="praznina"
          className="mx-[0.16em] inline whitespace-nowrap rounded-[5px] border-b-[3px] border-current/40 bg-current/[0.07] px-[0.65em] py-[0.08em] align-baseline"
        >
          {'\u00A0'.repeat(4)}
        </span>
      ) : null}
    </Fragment>
  ))
}
