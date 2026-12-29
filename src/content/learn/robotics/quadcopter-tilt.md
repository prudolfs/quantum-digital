## Spend part of the thrust on forward motion

Start with the **1 kg** craft from the [hover experiment](/learn/robotics/quadcopter-hover#experiment), without the camera. Its four rotors produce a total of **9.81 N** perpendicular to the frame. Tip the nose down and the thrust arrow tips with it. Gravity still points straight down.

Replay the first second at **30°**. The blue arrow shows the forward component, the green arrow the upward component. Try to keep the same tilt and finish at the starting height.

<!-- learn:experiment -->

## Recover the missing force

Measure tilt from level. The upward force is **thrust × cos(tilt)** and the forward force is **thrust × sin(tilt)**. At **30°**, the craft gets **8.50 N** up and **4.905 N** forward. Weight exceeds the upward force by about **1.31 N**. From rest, that costs about **0.66 m** of height in **1 s**.

Choose **Hold height**. The model divides weight by **cos(30°)**, giving **11.33 N** of total thrust. The extra thrust also increases forward acceleration. Both runs assume a fixed angle from the start, no drag and enough motor capacity. The craft starts with zero vertical speed each time.

## Turn the nose before moving

Now look down from above. **Yaw** turns the nose about the vertical axis. The greenhouse map keeps north at the top. A **body** direction turns with the gold nose, while a **map** direction stays tied to the building.

<!-- learn:experiment quadcopter-yaw -->

Here yaw increases clockwise from north. At **90°**, one metre forward in the body frame points **1 m east**. Choose **Map** to request **1 m north** instead. The craft now needs to move to its left. Try **180°** and predict which command takes it south.

This second diagram transforms a displacement, without simulating the flight to get there. It uses the same idea as [rotating coordinates](/learn/animation-and-physics/motion-coordinate-rotation#experiment).
