## Drive a square without looking outside

The rover commands four **2 m** straights at **0.5 m/s**. After each straight, it spends **1 s** turning left by **90°**. The complete route takes **20 s**. The dashed square is the route reconstructed from wheel rotation, called **wheel odometry**.

The controller assumes both wheels have the same radius. Give the right wheel a radius **3%** larger than assumed. The wheel encoders still report the expected turns. How far from the start does the rover actually finish?

<!-- learn:experiment -->

## Follow the growing angle error

Wheel travel equals wheel radius times rotation in radians. A larger wheel travels farther for the same encoder count. On the first straight the left wheel travels **2 m** while the right travels **2.06 m**. With a **0.4 m** track, the extra **0.06 m** adds **0.15 rad**, about **8.6°**, to the heading.

The mismatch also affects the turns. Over the whole square, the simulated rover ends about **0.90 m** from the start with **39.8°** of extra rotation. Set the error to zero to check that the ideal route closes. Then use a negative error and predict which way the path bends.

## Compare one loss of traction

Restore equal wheel radii. Between **6.6 s** and **7.4 s**, the right wheel crosses a slippery patch. Its encoder records the same rotation, but only part of that rotation moves the rover forward.

<!-- learn:experiment wheel-slip -->

At **25%** loss, the right wheel misses **0.10 m** of its intended **0.40 m** of travel. The heading changes by **−0.10 / 0.40 = −0.25 rad**, about **−14.3°**, relative to the encoder estimate.

The angle error stops growing when traction returns. The new heading still changes where the next straight ends. Look for an error that repeats on every leg before adjusting a wheel calibration. A single jump calls for a closer look at that part of the floor.

The experiment shows the true pose because it is a simulation. On a real rover you would need another observation, such as a known landmark, to expose that disagreement.
