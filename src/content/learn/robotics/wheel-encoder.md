## Count crossings

An encoder turns shaft rotation into a signal. Each time a mark passes a fixed sensor, a pulse begins. Count just the rising edges. Our disk produces **20 edges per wheel turn**, so each edge represents **18°**.

The gold pointer marks the sensor. The green ticks on the timeline show edge arrivals. Each column gives the total for one complete measurement window. Drag the cursor to compare six consecutive windows.

<!-- learn:experiment -->

## Why a moving wheel can read zero

At **15 rpm**, the wheel turns once every **4 seconds**. With **20 edges** per turn, one edge arrives every **200 ms**. A **100 ms** window therefore alternates between zero edges and one.

```ts
const rpm = (edges * 60_000) / (edgesPerTurn * windowMs)
```

The reported speeds alternate between **0 rpm** and **30 rpm**. The wheel never changed speed. Each window excludes its starting instant and includes its end, so an edge on a boundary counts exactly once.

## Choose a window

Try **500 ms**. Two or three edges give **12 rpm** or **18 rpm**. The estimate changes in smaller steps, but a new reading now takes half a second. At **200 ms**, one edge lands in each window for this particular speed. Change the speed and that convenient alignment disappears.

At very low speed, another option is to measure the time between edges. You then need a timeout to decide when the wheel has stopped. A single channel also leaves direction ambiguous. Two channels offset in phase let the controller determine which leads.

The next experiment uses ideal speed samples so you can isolate the behavior of the controller before adding measurement noise.
