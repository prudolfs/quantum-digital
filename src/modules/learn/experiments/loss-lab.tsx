import { useState } from 'react'
import { LabRange } from './lab'
import { squaredError } from './network'

export default function LossLab() {
  const [prediction, setPrediction] = useState(0.56)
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
        <figcaption className="learn-figure-heading">
          Squared error by example
        </figcaption>
        <table className="learn-lab-table">
          <thead>
            <tr>
              <th scope="col">Example</th>
              <th scope="col">Target</th>
              <th scope="col">Prediction</th>
              <th scope="col">Error</th>
              <th scope="col">Squared error</th>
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
