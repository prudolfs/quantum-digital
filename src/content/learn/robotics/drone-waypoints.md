## Put a clock on the path

A **path** tells us where to go. A **trajectory** also tells us when to be there. At a sharp corner, following the lines at constant speed would require the velocity vector to change direction instantly. Even if the speed reading stayed the same, that turn would demand unbounded acceleration.

The gold route connects three waypoints. The green trajectory rounds the middle one. Drag the waypoint sideways, then choose **Turn** to freeze the closest part of the bend. The purple reading gives the separation at the selected time. The drone is already moving when it enters the diagram.

<!-- learn:experiment -->

## Budget room to turn

Start with the middle point **6 m** across and **6 m** along. The two legs meet at a right angle. Take a point **2 m** before the corner and another **2 m** after it. Use those as the ends of a quadratic Bézier curve, with the original corner as its control point.

To draw the halfway point, find the midpoint of each short leg, then take the midpoint between those two marks. It lies **0.71 m** inside the corner. If the camera must pass directly over the waypoint, this shortcut misses it. One alternative is to stop there before changing direction.

## Check the limits

This model blends the incoming and outgoing velocity vectors at a constant rate over the curve. A straight-line speed of **4 m/s** would give the blend **1 s** to replace **4 m/s** in one direction with **4 m/s** at right angles. The size of that velocity change is **5.66 m/s**.

The model caps acceleration at **2 m/s²**. It lowers cruise speed to **2.38 m/s** and takes about **1.68 s** for the blend. Halfway through, the craft moves at **1.68 m/s**. Try lowering the speed cap to **2 m/s**, then straighten the route by setting **Along** to zero.

This is a planned motion with ideal tracking. It omits takeoff, braking at the finish and limits on how quickly acceleration changes. Compare the [rover’s corner cutting](/learn/robotics/path-tracking#experiment), where steering towards a point ahead changes the path during the run.
