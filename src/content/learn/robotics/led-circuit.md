## Trace the whole loop

Start at the **+** terminal of the rover’s battery. Follow the wire through the resistor and the light-emitting diode (LED), then back through the switch to **−**. That is the direction of **conventional current**. An open switch anywhere along that path interrupts the whole loop.

Close the switch, then flip the LED. Which of those two ways of turning the light off leaves the switch closed?

<!-- learn:experiment -->

## Why orientation matters

Voltage is a difference in electric potential between two points. The battery maintains **5 volts (V)** between its terminals. Current is the rate at which charge passes a point, measured in **amperes (A)**. You can have voltage across an open switch even while the current is zero.

A diode conducts much more readily in one direction. In the diagram, the bar marks the **cathode**. With the anode toward the positive supply and the cathode toward the return, our model LED conducts and drops **2 V**. Reversing it blocks current in this idealized circuit.

## Give the remaining voltage a path

The resistor opposes current. Its resistance is measured in **ohms (Ω)**. The LED takes **2 V** of the available **5 V**, leaving **3 V** across the **300 Ω** resistor. Divide the voltage across that resistor by its resistance to get **0.01 A**, or **10 milliamperes (mA)**.

The same current passes through both components. The LED converts some electrical energy into light, and the resistor dissipates energy as heat. The LED’s fixed voltage drop is a teaching approximation. Actual forward voltage varies with the part and the current.

[Adafruit’s LED example](https://learn.adafruit.com/lets-put-leds-in-things/basic-recipe) shows how the supply, LED and resistor fit together. Next, remove the LED so you can measure the resistor on its own.
