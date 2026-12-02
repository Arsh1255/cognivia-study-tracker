import React, { useLayoutEffect, useRef, useState } from 'react'
import { daysSince, predicted, retention } from './data/mockData'

export function Arrow({ diagonal = false }) {
  return (
    <svg
      className="arrow"
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={diagonal ? 'M4 16L15 5M5 5h10v10' : 'M3 10h13m-6-6 6 6-6 6'}
        stroke="currentColor"
        strokeWidth="1.45"
      />
    </svg>
  )
}

export function SymbolArt({ index }) {
  index = Math.max(0, index) % 4
  const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.1,
    strokeLinejoin: 'round',
  }
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" {...stroke}>
      {index === 0 &&
        [36, 29, 22, 15].map((y) => (
          <g key={y}>
            <path
              d={`M7 ${y}l21 -10 21 10-21 10z M7 ${y}v3l21 10 21-10v-3 M28 ${y + 10}v3`}
              fill="var(--tile)"
            />
          </g>
        ))}
      {index === 1 && (
        <>
          <path d="M9 14v28c0 10 38 10 38 0V14" />
          {[14, 20, 26, 32, 38, 44].map((y) => (
            <path key={y} d={`M9 ${y}c0 10 38 10 38 0`} />
          ))}
          <ellipse cx="28" cy="14" rx="19" ry="7" />
          <ellipse cx="28" cy="14" rx="12" ry="4" />
        </>
      )}
      {index === 2 && (
        <>
          <path d="M9 22l20-13 18 15-12 21-22-5-4-18 26 23-6-36-16 31 34-16-38-2" />
          {[
            [9, 22],
            [29, 9],
            [47, 24],
            [35, 45],
            [13, 40],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="3" fill="var(--tile)" />
          ))}
        </>
      )}
      {index === 3 && (
        <>
          {[0, 4, 8, 12, 16].map((n) => (
            <path key={n} d={`M${8 + n} ${17 - n / 2}l21 12v23l-21-12z`} />
          ))}
          <path d="M8 17l16-8 21 12-16 8m0 23 16-8V21" />
        </>
      )}
    </svg>
  )
}

export function Curve({ topic, compact = false }) {
  const svgRef = useRef(null)
  const [width, setWidth] = useState(compact ? 440 : 800)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(200, entry.contentRect.width)),
    )
    observer.observe(svgRef.current)
    return () => observer.disconnect()
  }, [])
  const age = daysSince(topic.lastReviewedDate)
  const end = Math.max(14, Math.ceil((age + 5) / 7) * 7)
  const height = compact ? 152 : 268
  const left = 39,
    bottom = height - 25,
    top = 16,
    right = width - 15
  const x = (d) => left + (d / end) * (right - left)
  const y = (score) => bottom - (score / 100) * (bottom - top)
  function line(start, stop) {
    return Array.from({ length: 61 }, (_, i) => {
      const day = start + ((stop - start) * i) / 60
      return (
        (i ? 'L' : 'M') +
        x(day).toFixed(2) +
        ',' +
        y(predicted(topic, day)).toFixed(2)
      )
    }).join(' ')
  }
  const sx = x(age),
    sy = y(predicted(topic, age))
  return (
    <svg
      ref={svgRef}
      className="curve"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Forgetting curve for ${topic.name}. Today, ${age} days since review, estimated retention is ${retention(topic)} percent. Dashed line projects future decay.`}
    >
      {[0, 50, 100].map((n) => (
        <g key={n}>
          <path
            d={`M${left} ${y(n)}H${right}`}
            stroke="var(--line)"
            strokeDasharray={n === 0 ? '0' : '2 4'}
          />
          <text x={left - 8} y={y(n) + 4} textAnchor="end">
            {n}%
          </text>
        </g>
      ))}
      <path d={`M${left} ${top}V${bottom}`} stroke="var(--line)" />
      {Array.from({ length: end / 7 + 1 }, (_, n) => n * 7).map((day) => (
        <text key={day} x={x(day)} y={height - 6} textAnchor="middle">
          {day}d
        </text>
      ))}
      <path
        d={line(0, age) + ` L${sx},${bottom} L${left},${bottom} Z`}
        fill="var(--accent)"
        opacity=".055"
      />
      <path
        d={line(0, age)}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.4"
      />
      <path
        d={line(age, end)}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeDasharray="5 5"
      />
      <path
        d={`M${sx} ${sy}V${bottom}`}
        stroke="var(--accent)"
        opacity=".6"
        strokeDasharray="2 3"
      />
      <circle
        cx={sx}
        cy={sy}
        r="4.5"
        fill="var(--accent)"
        stroke="var(--paper)"
        strokeWidth="1.5"
      />
      <text className="curve-today" x={sx + 7} y={sy < 27 ? sy + 16 : sy - 9}>
        Today · {retention(topic)}%
      </text>
    </svg>
  )
}
