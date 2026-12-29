## Two wheels, one moving midpoint

Imagine a line between the two drive wheels. Its length is the **track width**. The midpoint is the point we follow on the map. Positive wheel speed means forward travel. Assume the tires roll without slipping sideways.

Give the left wheel **20 cm/s** and the right wheel **40 cm/s**. The right wheel covers twice the distance in the same time. It takes the outside of the bend, so the rover turns left.

<!-- learn:experiment -->

## Predict the radius

The midpoint moves at the average wheel speed. The speed difference divided by the track width gives the heading change in radians per second. For a **40 cm** track, the two readings give **30 cm/s** forward and **0.5 rad/s** counterclockwise.

```ts
const speed = (left + right) / 2
const turnRate = (right - left) / width
const radius = turnRate === 0 ? Infinity : Math.abs(speed / turnRate)
```

The midpoint follows a circle of radius **60 cm**. The two wheels are **20 cm** either side of it, so their radii are **40 cm** and **80 cm**. That gives the same two-to-one ratio as the wheel speeds. Increase the track to **60 cm** without changing either speed. The turn rate falls to about **0.33 rad/s** and the radius grows to **90 cm**.

## Check the limits

**Straight** gives both wheels the same speed. The heading stays fixed. **Spin** gives the wheels opposite speeds of equal magnitude. The midpoint stays still while the body rotates. With both wheels stopped, there is no motion to describe.

The map shows an ideal drive with a fixed wheel separation. [WPILib’s differential drive guide](https://docs.wpilib.org/en/stable/docs/software/kinematics-and-odometry/differential-drive-kinematics.html) shows how the same quantities connect chassis motion to wheel commands. Next, put a range sensor on that moving chassis.
