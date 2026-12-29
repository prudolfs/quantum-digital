## Correct the error on every tick

The rover aims for **60 rpm**. A starting command of **60%** holds that speed on level ground in this model. At **1 s** an extra load appears. At **3 s** it disappears. The gold dashed line marks the target, green shows measured speed and purple shows the drive command.

Set **I** and **D** to zero. With **P = 1**, pause the trace at **3 s**. How much speed did the wheel lose?

<!-- learn:experiment -->

## Give each gain a job

The controller samples every **0.05 s**. The **error** is target speed minus measured speed. Each tick the wheel closes **20%** of the gap toward the speed supported by the command minus the load. One command point corresponds to **1 rpm** in this simplified model.

- **Proportional** action responds to the current error. With a load of **20** and **P = 1**, speed settles at **50 rpm**. The remaining **10 rpm** error adds **10** command points. Raising P to **10** makes the sampled loop overcorrect from tick to tick.
- **Integral** action accumulates past error. Restore **P = 1** and set **I = 4**. At **3 s** speed is back near **60 rpm**. The stored correction still pushes the wheel when the load disappears, so speed briefly overshoots.
- **Derivative** action responds to the rate of change. Try **D = 0.05**. A falling speed adds drive, while a rising speed subtracts it. Differentiating a noisy encoder reading can amplify small jumps.

```ts
const error = target - speed
const rate = (speed - previousSpeed) / dt
const request = 60 + p * error + integral - d * rate
const command = Math.max(0, Math.min(limit, request))
```

Here the derivative uses measured speed. The integral contribution for the next tick increases by **I × error × dt**. These gains belong to this model and sampling interval.

## When more effort is impossible

Now the load costs **35** command points and the output is capped at **75%**. Holding **60 rpm** would require **95%**. The wheel can reach only **40 rpm** under load. Watch what happens to the integral contribution while the command is stuck at the ceiling.

<!-- learn:experiment motor-windup -->

Without protection, the controller keeps accumulating positive error. At **4 s**, a second after the load disappears, the wheel still runs at about **74.6 rpm**.

Select **Protected**. When the request exceeds the limit and the error would push it farther out, the controller skips that integral update. It still accepts corrections that bring the request back toward the usable range. This is **conditional integration**, one way to prevent integral windup. At **4 s** the wheel is already near **60.8 rpm**.

Compare the two curves before and after **3 s**. Protection improves recovery. It cannot give the motor the missing torque. [WPILib’s PID guide](https://docs.wpilib.org/en/latest/docs/software/advanced-controls/controllers/pidcontroller.html) describes other ways to limit integral action.
