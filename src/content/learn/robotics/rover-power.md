## One supply, two loads

The motors and controller share a **5 V** supply. The battery and wiring have some resistance. As the motors draw more current, the voltage lost along that shared path increases. The controller sees whatever voltage remains.

In this model, the controller resets below **4.5 V**. Press **Play** and watch the supply rail, the line that feeds both loads. Pin the first trace so you can compare it with a second start.

<!-- learn:experiment -->

## Catch the dip

At **0.4 s**, the total current jumps from **0.2 A** to **2 A**. Multiply current by resistance to find the voltage drop. With **0.4 Ω** in the supply path, the drop is **2 × 0.4 = 0.8 V**. That leaves **4.2 V** at the controller.

At **1.2 s**, the current settles to **0.6 A** and the rail recovers to **4.76 V**. If you measured only after the wheels were turning, you would miss the reset.

## How much resistance can the rover tolerate?

There’s **0.5 V** to spare. Divide that by the peak current of **2 A** and you get **0.25 Ω**. Set the slider there, then increase resistance by one step. At **0.26 Ω**, the rail falls to **4.48 V**.

The experiment prescribes a current pulse even if the controller resets. A real motor’s current also depends on its speed and load. The reset threshold belongs to this example, so check the controller’s specifications before applying the calculation elsewhere.
