export type Motion = { position: number; velocity: number }
export type MotionFrame = {
  frame: number
  time: number
  frameBased: Motion
  elapsedTime: Motion
}

export const motionDuration = 2
export const motionScale = 240
export const referenceFps = 60
export const initialMotion = { position: 0, velocity: 20 }

export function advance(
  state: Motion,
  acceleration: number,
  dt: number,
): Motion {
  return {
    position:
      state.position + state.velocity * dt + 0.5 * acceleration * dt ** 2,
    velocity: state.velocity + acceleration * dt,
  }
}

export function buildMotionRun(fps: number, acceleration: number) {
  let current: MotionFrame = {
    frame: 0,
    time: 0,
    frameBased: initialMotion,
    elapsedTime: initialMotion,
  }
  const frames = [current]

  for (let frame = 1; frame <= motionDuration * fps; frame++) {
    current = {
      frame,
      time: frame / fps,
      frameBased: advance(current.frameBased, acceleration, 1 / referenceFps),
      elapsedTime: advance(current.elapsedTime, acceleration, 1 / fps),
    }
    frames.push(current)
  }

  return frames
}
