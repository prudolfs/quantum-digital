## Two paths through the rover

The processor sends a voltage signal to the **gate** of a transistor. The motor takes its current from a separate supply path. In this example a low-side MOSFET acts as a switch between the motor and the supply return.

Choose **Before**. Trace conventional current from **+6 V** down through the motor and the conducting transistor to the return. The gate is insulated from this path. Its driver moves charge to change the gate voltage, while the supply provides the sustained motor current.

<!-- learn:experiment -->

## Where does the current go at zero?

The motor winding has **inductance**. Its magnetic field stores energy, so the current cannot fall from **2 A** to zero in an instant. At switch-off the voltage across the winding changes polarity. The flyback diode, normally reverse-biased, now conducts.

Follow the new loop. Current still travels down through the motor. It returns up through the diode to the motor’s upper terminal. The transistor carries no current in this ideal off state. Without a return path the winding could produce a large voltage spike.

## Read the decay

This short experiment holds the rotor still. A **6 V** supply and **3 Ω** winding give **2 A** before switch-off. With **6 mH** of inductance and an ideal diode, the decay time constant is **L / R = 2 ms**. Each time constant leaves about **37%** of the previous current.

Set time to **2 ms**. The meter reads about **0.74 A**. At **8 ms** only **0.04 A** remains. A real diode has a voltage drop and a spinning motor also generates voltage, so the curve changes.

[Arduino’s transistor motor example](https://docs.arduino.cc/learn/electronics/transistor-motor-control) shows the control and power paths in a physical circuit. To turn the wheel both ways, we need to switch both motor terminals.
