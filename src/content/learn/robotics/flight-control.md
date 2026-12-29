## Follow the request down the stack

To move a camera **1 m** forward, the controller first asks for speed. To gain speed it needs acceleration. To accelerate it tips the thrust vector by changing **pitch**. To reach that pitch it commands a **body rate**, the speed of rotation about the craft’s sideways axis.

The four rows share one clock. Gold is the target and green is the simulated response. Each row has its own vertical scale. Choose **Rate** and compare the readings at **0.05 s** before and after increasing the lag.

<!-- learn:experiment -->

## Work through the first instant

At **0 s** the craft is level and still. This simplified controller requests **1 m/s** for the **1 m** position error. It doubles the speed error to request **2 m/s²** of forward acceleration.

Near hover, forward acceleration is approximately **9.81 × pitch** with pitch in radians and nose-down positive. Dividing **2** by **9.81** gives **0.204 rad**, or **11.7°**. The attitude loop asks for five times that angle error per second, initially **58.4°/s**.

The inner loop takes time to respond. At **0.05 s**, a **50 ms** time constant gives **36.1°/s** of actual rotation. Increase the time constant to **350 ms** and the rate reaches only **7.8°/s**. The request starts the same in both runs. The first difference in the response appears in the rate row.

## Read the response back up

Rate accumulates into pitch. Tilt changes speed, and speed changes position. At **1 s**, inspect the slow loop. The speed already exceeds **1 m/s**, yet the nose is still down. The controller has asked for braking, but the craft is still accelerating forward.

This one-axis model updates every **10 ms**, holds altitude implicitly and replaces motor dynamics with a first-order response. The [PX4 v1.18 controller diagrams](https://docs.px4.io/v1.18/en/flight_stack/controller_diagrams) show how a full flight stack handles acceleration limits, attitude and body rates.
