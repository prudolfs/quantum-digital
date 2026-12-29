## Watch the target leave the aisle

A planner gives the rover a path. A **path tracker** turns that path into steering commands. This one finds the nearest sample along the remaining route, moves forward along the path by a chosen **lookahead** distance and aims for that point.

Set the lookahead to **2.5 m** and replay. Pause when the gold target rounds the first corner. The rover is still on the straight, but its target is already off to the left.

<!-- learn:experiment -->

## Measure the shortcut

This version of **pure pursuit** steers along a circular arc towards the target. In the rover’s frame, let **y** be the target’s sideways offset and **d** its straight-line distance. The curvature is **2y / d²**. A target straight ahead gives zero curvature. At a bend, **d** can be shorter than the distance measured along the path.

The simulated rover travels at **1 m/s** and updates every **0.05 s**. Peak error is the largest distance to the nearest path sample during the run. The samples are **5 cm** apart. Delivery ends within **5 cm** of the goal.

At **0.5 m** lookahead the trip takes **11.70 s** with about **10 cm** peak error. At **2.5 m** it takes **10.30 s** with **69 cm** peak error. If the tray can stray only **25 cm**, try to find the fastest setting that still fits.

## Block the last aisle

Select **Block aisle**. A separate stop rule halts the run before the crate. Changing the lookahead still leaves the planned route going through it. The rover needs an updated [costmap](/learn/robotics/costmap#experiment) and a new route.

The model assumes instant steering response and constant speed until the stop. [Nav2’s regulated pure pursuit controller](https://docs.nav2.org/jazzy/configuration_and_development/configuration_guide/controller_plugins/configuring_regulated_pp/) also considers speed, curvature and nearby obstacles.
