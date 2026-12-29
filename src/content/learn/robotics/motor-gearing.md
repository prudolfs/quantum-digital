## Start at the wheel

A steeper hill pulls the rover back harder. To hold speed, the wheel must supply more **torque**, the turning effect of a force. At the tire, torque equals tangential force times wheel radius.

Give one driven wheel a **1 kg** share of the rover’s mass, a **0.05 m** radius and a constant **0.04 N·m** of rolling resistance. On a **20°** slope, the downhill force is **1 × 9.81 × sin(20°) ≈ 3.36 N**. The wheel needs **3.36 × 0.05 + 0.04 ≈ 0.208 N·m**.

<!-- learn:experiment -->

## Trade speed for torque

A **4:1** reduction means four motor turns per wheel turn. With **80%** gearbox efficiency, delivering **0.208 N·m** takes about **0.065 N·m** at the motor. Our motor produces **0.05 N·m** per ampere, so the winding draws about **1.30 A**.

The spinning motor generates a voltage opposing the supply, called **back EMF**. As load slows the motor, that opposing voltage falls. More current flows through the winding and torque rises.

```ts
// Steady forward motion at 6 V, with a 3 Ω winding.
const shaftRadPerSec = (6 - 3 * amps) / 0.05
const wheelRpm = (shaftRadPerSec * 60) / (2 * Math.PI * reduction)
```

The **0.05** in the speed calculation is the back EMF constant in volts per radian per second. At **4:1**, the wheel reaches about **100 rpm**. Try **8:1**. The motor turns faster, yet the wheel reaches only **97 rpm** because the gearbox now requires twice as many motor turns.

## Find the stall

At **2:1**, the wheel can deliver only **0.160 N·m** at the motor’s **2 A** stall current. Mechanical power equals torque times angular speed. At zero speed the wheel delivers **0 W**, even as the winding dissipates power.

The simulation stops at stall and omits rollback, wheel slip and heating. [Precision Microdrives’ torque and speed guide](https://www.precisionmicrodrives.com/ab-032) shows how to read the corresponding curves for a particular motor. Next, measure the wheel’s speed from pulses.
