## Give the centre a boundary

A **footprint** is the shape the loaded rover occupies when seen from above. Approximate it with a disc wide enough to enclose the tray. If the disc touches a wall, its centre is too close.

Instead of moving the disc against every obstacle at every step, expand the obstacles by the disc radius. The centre must stay outside the expanded area. Choose **Point** to see the shortest route for a centre with no width, then switch to **Footprint**.

<!-- learn:experiment -->

## Count the squares

Each cell is **20 cm** wide. The direct crossing takes **22** horizontal steps, or **4.4 m**. A **40 cm** rover centred in the **60 cm** doorway has **10 cm** to spare on each side.

Widen the tray to **60 cm**. The clearance falls to zero. This model rejects contact, so the centre must go through the upper passage. Scrub the route to see where the extra **14** vertical steps go. The trip grows to **7.2 m**. At **100 cm** even the upper passage offers zero clearance.

## Decide what a cost means

This **costmap** uses a hard rule. A cell centre is either allowed or blocked. Moving one cell horizontally or vertically costs one step. A breadth-first search visits cells in order of step count, so the first route it finds to the goal is a shortest one under those rules.

A real planner can also assign rising costs near obstacles to favour extra clearance. The [Nav2 tuning guide](https://docs.nav2.org/jazzy/configuration_and_development/tuning_guide/) explains that use of inflation. A rectangular tray may fit at one angle and catch at another. The disc trades some possible routes for a simpler check.

Try the [pathfinding experiment](/learn/animation-and-physics/advanced-pathfinding#experiment) to see when a longer route costs less than a short one.
