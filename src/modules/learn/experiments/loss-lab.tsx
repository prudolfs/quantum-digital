import { useDrag } from './use-drag'
import { useState } from 'react'
import { LabRange, LabReset } from './lab'
import { squaredError } from './network'

export default function LossLab() {
  const [prediction, setPrediction] = useState(0.56)
  const drag = useDrag((px) =>
    setPrediction(
      Math.max(0, Math.min(100, Math.round((px - 48) / 1.44))) / 100,
    ),
  )
  const rows = [
    { example: 'A', prediction, target: 1 },
    { example: 'B', prediction: 0.25, target: 0 },
    { example: 'C', prediction: 0.75, target: 1 },
  ]
  const mean =
    rows.reduce(
      (total, row) => total + squaredError(row.prediction, row.target),
      0,
    ) / rows.length

  return (
    <>
      <figure className="learn-figure">
        <figcaption data-page-reveal className="learn-figure-heading">
          Drag the handle to shrink A’s error square. Can the mean reach zero?
        </figcaption>
        <svg
          viewBox="0 0 624 210"
          role="img"
          aria-label="Each square has side length equal to the absolute error. Drag horizontally in the first square to adjust A."
        >
          {rows.map(({ example, prediction: value, target }, i) => {
            const size = Math.abs(target - value) * 144
            return (
              <g key={example} transform={`translate(${48 + i * 200} 16)`}>
                <rect
                  width="144"
                  height="144"
                  fill="var(--learn-region-zero)"
                  stroke="var(--color-border)"
                />
                <rect
                  width={size}
                  height={size}
                  x={144 - size}
                  y={144 - size}
                  fill={i === 0 ? 'var(--learn-violet)' : 'var(--learn-teal)'}
                  opacity=".65"
                />
                <text
                  className="learn-chart-label"
                  textAnchor="middle"
                  x="72"
                  y="176"
                >
                  {example} · {squaredError(value, target).toFixed(4)}
                </text>
              </g>
            )
          })}
          <path
            d={`M${48 + prediction * 144} 16v144`}
            className="learn-boundary"
          />
          <circle
            cx={48 + prediction * 144}
            cy={160}
            r="11"
            className="learn-sample-ring"
          />
          <svg
            {...drag}
            x="16"
            y="0"
            width="200"
            height="200"
            viewBox="16 0 200 200"
          >
            <rect x="16" width="200" height="200" fill="transparent" />
          </svg>
        </svg>
        <table className="learn-lab-table learn-errors">
          <thead>
            <tr>
              <th scope="col" aria-label="Example">
                ID
              </th>
              <th scope="col">Target</th>
              <th scope="col" aria-label="Prediction">
                Estimate
              </th>
              <th scope="col">Error</th>
              <th scope="col" aria-label="Squared error">
                Error²
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.example}>
                <th scope="row">{row.example}</th>
                <td>{row.target}</td>
                <td>{row.prediction.toFixed(2)}</td>
                <td>{(row.prediction - row.target).toFixed(2)}</td>
                <td>{squaredError(row.prediction, row.target).toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
      <div className="learn-controls">
        <LabRange
          action={<LabReset onReset={() => setPrediction(0.56)} />}
          label="Prediction for A"
          value={prediction}
          min={0}
          max={1}
          step={0.01}
          onChange={setPrediction}
        />
        <p className="learn-readout" role="status">
          Mean squared error {mean.toFixed(4)}
        </p>
      </div>
    </>
  )
}
