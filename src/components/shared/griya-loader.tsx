import { cn } from "@/lib/utils"

type Props = {
  className?: string
  label?: string
}

/**
 * Looping Griyaku logo loader: the roof and "G" are drawn as a stroke,
 * then the house fills in, holds, and fades out before restarting.
 */
export default function GriyaLoader({ className, label = "Loading..." }: Props) {
  return (
    <div role="status" aria-label={label} className={cn("inline-flex size-24", className)}>
      <svg viewBox="0 0 100 70" className="size-full" fill="none">
        <style>{`
          .gl-draw { stroke-dasharray: 1; stroke-dashoffset: 1; }
          .gl-roof { animation: gl-roof 2.4s ease-in-out infinite; }
          .gl-g    { animation: gl-g 2.4s ease-in-out infinite; }
          .gl-fill { animation: gl-fill 2.4s ease-in-out infinite; }

          @keyframes gl-roof {
            0%        { stroke-dashoffset: 1; opacity: 1; }
            30%, 85%  { stroke-dashoffset: 0; opacity: 1; }
            100%      { stroke-dashoffset: 0; opacity: 0; }
          }
          @keyframes gl-g {
            0%, 20%   { stroke-dashoffset: 1; opacity: 1; }
            60%, 85%  { stroke-dashoffset: 0; opacity: 1; }
            100%      { stroke-dashoffset: 0; opacity: 0; }
          }
          @keyframes gl-fill {
            0%, 50%   { opacity: 0; }
            65%, 85%  { opacity: 1; }
            100%      { opacity: 0; }
          }
          @media (prefers-reduced-motion: reduce) {
            .gl-roof, .gl-g, .gl-fill { animation-duration: 6s; }
          }
        `}</style>

        {/* House body + keyhole */}
        <g className="gl-fill">
          <path
            d="M34 27 L49.5 15.5 L62.5 25 L62.5 40 L65.5 40 A16 16 0 0 1 34 43 Z"
            fill="#1E3A64"
          />
          <circle cx="49" cy="40" r="4.5" fill="white" />
          <path d="M46.8 43 L51.2 43 L52.8 56 L45.2 56 Z" fill="white" />
        </g>

        {/* Roof + chimney */}
        <path
          className="gl-draw gl-roof"
          pathLength={1}
          d="M16 31 L49.5 7.5 L66 19 L66 10 M66 19 L83 31"
          stroke="#E0693A"
          strokeWidth="6.5"
          strokeLinejoin="miter"
        />

        {/* The "G" */}
        <path
          className="gl-draw gl-g"
          pathLength={1}
          d="M30 28 L30 43 A19.5 19.5 0 0 0 69 43 L69 40 L54 40"
          stroke="#E0693A"
          strokeWidth="7"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
