## Integrate a tiny error

A gyroscope measures **angular rate**. To estimate roll, multiply each reading by the elapsed time and add it to the previous angle. A constant offset in the reading is called **bias**.

The test rig stays level. With **0.5°/s** of bias, the gyro alone reports **3°** of roll after **6 s**. Set correction to zero and replay. Then restore **1%** and watch the horizon settle closer to level.

<!-- learn:experiment -->

## Borrow a reference from gravity

When the rig is still, an accelerometer measures the support force per unit mass. Its direction gives us a reference for tilt. A **complementary filter** uses the gyro for fast changes and gently pulls the predicted angle towards the accelerometer estimate.

Every **0.01 s**, the simulation applies this update in degrees.

```ts
const predicted = previous + gyroRate * 0.01
const fused = predicted + 0.01 * (accelAngle - predicted)
```

The first **0.01** is the sample interval in seconds. The second is the **1%** correction fraction. With the default bias, the corrected estimate reaches about **0.49°** after **6 s**. A small error persists because every gyro sample adds a little more drift.

## Fool the reference

Choose **Push 2 m/s²**. From **2 s** to **4 s** the rig accelerates sideways while staying level. The accelerometer now senses both the sideways push and the vertical support. If we interpret the whole signal as a tilt, the apparent angle is **atan(2 / 9.81) ≈ 11.52°**.

At **4 s** the fused estimate reaches **10.47°** while the gyro alone reads **2°**. Increase correction to **5%**. The filter trusts the misleading reading more quickly. Scrub past the push and that same trust helps it recover.

This experiment isolates one axis and omits vibration and sensor noise. [Analog Devices explains the assumptions behind tilt sensing](https://www.analog.com/en/resources/app-notes/an-1057.html), and the [AHRS complementary filter guide](https://ahrs.readthedocs.io/en/latest/filters/complementary.html) extends the update to multiple axes.
