## Read one beam

A **lidar** measures distance with light. In a simple time-of-flight sensor a pulse travels to a surface and back. Multiply the round-trip time by the speed of light and divide by **2** to get the range. Combine that range with the direction of the beam and the [sensor pose](/learn/robotics/sensor-frames#experiment) to place the hit on a map.

Replay the sweep and pause as the beam passes through the doorway. Follow the line from the rover to the first surface it meets.

<!-- learn:experiment -->

## Keep three kinds of evidence

An **occupancy grid** divides the floor into cells. This ideal scan marks each crossed cell **free** and the first return **occupied**. A cell the beam never reached stays **unknown**. A wall can hide an obstacle just a few centimetres behind it.

The near scan finds **19** occupied cells. The beams through the opening reach the back wall, but they miss a short shelf above the doorway on the map. Choose **Far side**. We keep the first scan, place the rover beyond the opening and scan again. The combined map now has **28** occupied cells. Part of the back wall is still hidden by the shelf.

## Check the height

A single scan describes a slice through the greenhouse. A beam can pass under a tabletop that overhangs the tray. Real maps also have to handle noisy returns and objects that move. The [Nav2 obstacle layer](https://docs.nav2.org/jazzy/configuration_and_development/configuration_guide/core_servers/costmap_2d/costmap_plugins/obstacle/) lets a sensor mark obstacles and clear previously occupied space along observed rays.
