## Replay the second wall

Each time the rover sees the wall, it draws the observation relative to its estimated position. If [wheel odometry](/learn/robotics/wheel-odometry#experiment) drifts, the wall moves on the map even when the range sensor is exact.

Here the rover travels **16** one-metre steps around a rectangle. Its position estimate drifts **5 cm** to the right per step. Replay the lap and look for the blue copy of the gold wall at **A**.

<!-- learn:experiment -->

## Let a later observation correct earlier ones

The rover recognises the starting bay and verifies its position against a unique marker. This adds a **loop closure**, a constraint connecting two visits to the same place. Choose **Accept A** and replay. The last second shows the correction. The purple line preserves the original estimate.

The endpoint needs to move **0.80 m** left. Here the start is fixed, headings are known and every translation has equal uncertainty. We share the correction equally across the steps. The first pose stays put, the halfway pose shifts **0.40 m** and the final one shifts **0.80 m**. Observations attached to those poses move with them.

Estimating the path and building the map together is called **simultaneous localisation and mapping**, or **SLAM**. A [pose graph](https://gtsam.org/tutorials/intro.html) can weight many relative measurements by their uncertainty. This example uses one exact return constraint.

## Try a convincing wrong answer

There is another identical bay **2 m** left of A. The rover really returns to A. Predict what happens if a matching algorithm insists the last observation belongs to **B**.

<!-- learn:experiment false-match -->

The solver can satisfy that match exactly by shifting the endpoint **2.80 m** left. It ends **2 m** from the true position, worse than the original drift. A clean join can still produce a bad map. Check nearby geometry or a distinct landmark before trusting a repeated pattern.
