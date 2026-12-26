import { splitParagraphs } from '@/lib/paragraphs'

/** A long block of copy, set as short paragraphs. */
export default function Paragraphs({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`space-y-4 ${className}`}>
      {splitParagraphs(text).map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  )
}
