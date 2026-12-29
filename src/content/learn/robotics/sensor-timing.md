## A range reading has a time

The rover points east down an aisle. Its sensor is at **x = 1 m** when it measures a wall **3 m** ahead. That puts the wall at **x = 4 m**. The reading travels through a queue while the rover keeps moving.

Set the speed to **100 cm/s** and the delay to **500 ms**. Compare the map built from the pose when the message arrives with the map built from the pose when the sample was taken.

<!-- learn:experiment -->

## Separate capture from receipt

In **0.5 s** the rover advances **0.5 m**. At receipt the sensor is at **x = 1.5 m**. Adding the old range to that new position invents a wall at **4.5 m**. The sensor’s original **3 m** reading was accurate.

For this straight, constant-speed run, the error is **speed × delay**. Double either input and the error doubles. Stop the rover or set delay to zero and both reconstructions agree.

## Use the pose at the sample time

Keep a short history of timestamped poses. Look up the pose at capture, interpolating between nearby samples when appropriate. Transform the hit using that pose and the sensor mount. This requires timestamps on a common clock.

If the rover turns while the message waits, the heading changes too. Subtracting a fixed distance cannot repair that rotation. When pose history does not cover the sample, flag the gap instead of silently using the newest pose.

A timestamp tells you which estimate to use. It still leaves the question of how much to trust that estimate.
