## Turn shade into a voltage

The rover needs to tell a bright aisle from a shaded one. A photoresistor changes resistance with light. Put it in the upper half of a **5 V** divider, with a fixed **10 kΩ** resistor below it. More shade raises the upper resistance and pulls the tap voltage down.

The sensor in this experiment changes linearly from **1 kΩ** in full light to **19 kΩ** in full shade. Real photocells have a different response curve. At **50%** shade the two resistors match, so the tap reads **2.5 V**.

<!-- learn:experiment -->

## Turn the voltage into a code

An **analog-to-digital converter (ADC)** samples a voltage and assigns it a number. This one uses **3 bits**, enough for **8** possible codes from **000** to **111**. With a **5 V** reference, each bin is **5 / 8 = 0.625 V** wide. The bright bar marks the selected bin.

```ts
const code = Math.min(7, Math.floor((volts / reference) * 8))
```

At **2.5 V**, the result is **4**, written **100** in binary. Move from **50%** to **49%** shade. The voltage increases slightly but stays in the same bin. This loss of detail is **quantization**.

## Find the point where detail disappears

Set shade to **0%**. The tap reaches about **4.55 V**, already in the top bin of the **5 V** converter. Now lower the reference to **3.3 V**. The code still reads **111**, but the input exceeds the entire measurement range. This is **clipping**. The simulated converter cannot distinguish any higher readings.

The reference in this model sets the measurement range. Actual input limits depend on the device. [Adafruit’s photocell guide](https://learn.adafruit.com/photocells/circuitpython) shows how a divider feeds an analog input.
