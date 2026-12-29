## Start with balanced forces

The **1 kg** quadcopter weighs **9.81 N**. Its four rotors push up with exactly that much force. Starting from rest, it stays at the same height.

Add the **200 g** camera. Let the first second finish, then choose **Match weight**. Watch the velocity arrow as the two force arrows become equal.

<!-- learn:experiment -->

## The first second

With the camera, mass rises to **1.2 kg**. Weight becomes **1.2 × 9.81 = 11.772 N**. Take upward as positive. Subtract weight from thrust and divide by mass to find the acceleration.

```ts
const acceleration = (9.81 - 11.772) / 1.2 // −1.635 m/s²
const seconds = 1
const velocity = acceleration * seconds
const displacement = 0.5 * acceleration * seconds ** 2
```

The craft drops about **0.82 m** and reaches a downward speed of **1.635 m/s**. The calculation assumes constant thrust, level flight and no drag.

## Stop the descent

Matching weight makes acceleration zero. The craft keeps its downward velocity and drops another **1.635 m** in the next second. To stop, the rotors must briefly push harder than gravity pulls down.

Choose **Brake**. The model calculates the thrust needed to cancel the current velocity in **one second**. Once the craft stops, choose **Match weight** again to hold the new height. Compare that with **Hover from rest**, which starts a fresh trial at the original height. Moving the thrust slider also starts a fresh trial from rest.

To isolate the role of time, compare [velocity and acceleration](/learn/animation-and-physics/position-velocity-and-time#experiment) with the same starting speed over different intervals.
