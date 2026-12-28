import { useState } from 'react'
import { Chart, LabRange, LabReset } from './lab'
import { sigmoid } from './network'

const samples = Array.from({ length: 81 }, (_, index) => -2 + index / 20)

export default function ActivationLab() {
  const [input, setInput] = useState(-0.5)
  const step = Number(input >= 0)
  const relu = Math.max(0, input)
  const smooth = sigmoid(input)

  return (
    <>
      <Chart
        title="Drag across zero. Which output jumps?"
        onScrub={(value) => setInput(Math.round(value * 20) / 20)}
        description={`At input ${input}, hard step gives ${step}, ReLU gives ${relu}, and sigmoid gives ${smooth.toFixed(3)}.`}
        xLabel="Weighted sum + bias"
        yLabel="Output"
        xRange={[-2, 2]}
        yRange={[0, 2]}
        legend={
          <>
            <li>
              <span className="learn-key learn-key-dashed" />
              Hard step
            </li>
            <li>
              <span className="learn-key learn-key-teal" />
              ReLU
            </li>
            <li>
              <span className="learn-key" />
              Sigmoid
            </li>
          </>
        }
      >
        {({ x, y, points }) => (
          <>
            <polyline
              className="learn-curve learn-curve-teal"
              points={points([
                [-2, 0],
                [0, 0],
                [2, 2],
              ])}
            />
            <path
              className="learn-curve learn-curve-dashed"
              d={`M ${x(-2)} ${y(0)} H ${x(0)} M ${x(0)} ${y(1)} H ${x(2)}`}
            />
            <circle className="learn-open-marker" cx={x(0)} cy={y(0)} r={5} />
            <circle className="learn-sample-dot" cx={x(0)} cy={y(1)} r={5} />
            <polyline
              className="learn-curve"
              points={points(samples.map((value) => [value, sigmoid(value)]))}
            />
            <line
              className="learn-boundary"
              x1={x(input)}
              x2={x(input)}
              y1={y(0)}
              y2={y(2)}
            />
            <circle
              className="learn-sample-ring"
              cx={x(input)}
              cy={y(step)}
              r={5}
            />
            <rect
              className="learn-point-one"
              x={x(input) - 5}
              y={y(relu) - 5}
              width={10}
              height={10}
            />
            <circle
              className="learn-sample-ring"
              cx={x(input)}
              cy={y(smooth)}
              r={5}
            />
          </>
        )}
      </Chart>
      <div className="learn-controls">
        <LabRange
          action={<LabReset onReset={() => setInput(-0.5)} />}
          label="Activation input"
          value={input}
          min={-2}
          max={2}
          step={0.05}
          onChange={setInput}
        />
        <p className="learn-readout" role="status">
          <span>Hard step {step}</span>
          <span>ReLU {relu.toFixed(2)}</span>
          <span>Sigmoid {smooth.toFixed(3)}</span>
        </p>
      </div>
    </>
  )
}
