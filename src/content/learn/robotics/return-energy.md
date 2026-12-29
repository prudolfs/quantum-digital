## Price the extra pass

In this simulated inspection, the craft starts with **12 Wh**. Set aside **2 Wh** for the exercise. The direct route runs **240 m** out and **240 m** back. The detour adds **120 m** of inspection before returning from the same point.

The blue curve gives an invented electrical load in watts, **P = 120 + 5v²**, where **v** is airspeed in metres per second. Scrub elapsed time. The blue dot marks the turnaround, the purple cursor shows progress and the margin projects the entire trip.

<!-- learn:experiment -->

## Multiply power by time

At **4 m/s** the model draws **200 W**. In calm air the direct trip takes **120 s**, so it uses **200 × 120 / 3,600 = 6.67 Wh**. Subtract that and the reserve from the starting energy. The margin is **3.33 Wh**.

Choose **Detour**. The extra **30 s** costs **1.67 Wh**. Now reduce airspeed to **2 m/s**. Power drops to **140 W**, yet the trip lasts **300 s** and uses **11.67 Wh**. The lower power draw lasts long enough to eat into the reserve.

## Change the wind after turning

Return to the direct route and hold airspeed at **4 m/s**. The outbound leg stays calm. A headwind starts at the turnaround. Compare the selected trip with the grey calm-air endpoint.

<!-- learn:experiment return-headwind -->

A **2 m/s** headwind cuts return ground speed to **2 m/s**. The outbound leg takes **60 s**, the return takes **120 s**, and the total cost is **10 Wh**. The trip finishes exactly at the simulated reserve.

At **3 m/s** of headwind the return takes four times as long as the outward leg. Move the turnaround to **140 m**. The round trip takes **175 s**, leaving about **0.28 Wh** above reserve. Another **10 m** would put the projected margin below zero.

The chart stops drawing battery charge at zero. Energy demand continues for the projected route. This exercise assumes constant airspeed and ignores climbs, turns, battery behaviour and changing weather. Its power curve and reserve are fictional inputs for comparing scenarios.
