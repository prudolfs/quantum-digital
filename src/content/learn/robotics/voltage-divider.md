## Measure from the return

A rover sensor needs a signal between **0 V** and **5 V**. Put two resistors in series and read the connection between them, called the **tap**. Keep the meter’s black probe on the return, our **0 V** reference. Move the other probe across the three nodes.

<!-- learn:experiment -->

## Follow the same current through both resistors

Two **10 kΩ** resistors in series add up to **20 kΩ**. One kilohm is **1,000 Ω**. The current is **5 V / 20 kΩ = 0.25 mA**. The lower resistor sits between the tap and the return, so its voltage drop gives the tap reading, **0.25 mA × 10 kΩ = 2.5 V**.

The lower resistor gets its share of the total voltage. Set it to **30 kΩ** and the tap rises to **5 × 30 / (10 + 30) = 3.75 V**. The supply stays fixed while the current falls.

## What happens when the reader draws current?

Return to two equal resistors. This time the device reading the tap behaves like another **10 kΩ** resistor connected between the tap and the return. Predict which way the tap voltage moves before connecting it.

<!-- learn:experiment divider-load -->

The two lower branches share the same voltage. Each carries the same current, so together they draw twice as much as one branch would at that voltage. Their equivalent resistance is **5 kΩ**. The upper resistor still measures **10 kΩ**, so the tap falls to **5 × 5 / (10 + 5) ≈ 1.67 V**.

Raise the load resistance to **40 kΩ**. Less current leaves through that branch and the tap moves closer to its original reading. This is why the input resistance of a measuring device matters.
