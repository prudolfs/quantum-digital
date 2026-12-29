## Choose a diagonal

Four switches form an **H-bridge**. The motor sits across the middle of the H. Each side can connect its motor terminal to the positive supply or the return.

Close the upper left and lower right switches to put **+6 V** across the motor from left to right. The other diagonal applies **−6 V**. The experiment offers only valid combinations. Closing the upper and lower switches on the same side would short the supply.

<!-- learn:experiment -->

## Reverse, coast or brake?

Every run starts with the wheel turning forward at **60 rpm**. Select **Reverse** and drag time back to **0 s**. The voltage has already reversed. The wheel still has its original velocity. In this simplified response it passes through zero at about **0.25 s**.

**Coast** opens all four switches. Once the winding current decays, mechanical losses slow the wheel. **Brake** connects both terminals to the return. The spinning motor generates a voltage and drives current around the closed loop. The resulting torque opposes rotation.

Compare the two at **1 s**. Coasting leaves about **31 rpm**. Braking leaves about **0.1 rpm**. These curves use illustrative time constants for the same wheel, without modeling switching transients. The [TI DRV8870 data sheet](https://www.ti.com/lit/ds/symlink/drv8870.pdf) describes the corresponding driver states.

## Change speed without changing the supply

Pulse-width modulation (**PWM**) repeats a short cycle. During the high part the bridge drives the motor. During the low part it connects both terminals to the same potential. The fraction spent driving is the **duty cycle**.

<!-- learn:experiment motor-pwm -->

At **50%** duty the motor sees **6 V** for half the cycle and **0 V** for the other half. Its mean terminal voltage is **3 V**. The pulses are drawn on an expanded time scale. The wheel shows steady motion after the startup transient.

This model assumes fast switching, an unloaded full-drive speed of **100 rpm** and a constant opposing torque equivalent to **20 percentage points** of drive. At **50%**, the wheel reaches **30 rpm**. At **20%** it stalls. Change the load and the same command can produce a different speed.
