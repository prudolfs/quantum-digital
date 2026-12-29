## Read the evidence on one clock

The drone crosses four rows centred at **2, 4, 6 and 8 m**. Its command advances at **1 m/s**. A photo counts as a hit if its centre falls within **25 cm** of the intended row. This is a separate close-up pass with a narrower frame than the [coverage survey](/learn/robotics/camera-coverage#experiment).

The replay generates a simulated log from two adjustable delays. Above the plot, the rectangles show where the photos landed. Below, the horizontal axis is time. The vertical axis shows position **relative to the command**, in metres. Gold marks camera events. Scrub to the second photo.

<!-- learn:experiment -->

## The aircraft arrives late

Choose **Lag**. The camera fires on schedule at **4 s**. The command has reached **4 m**, but the craft follows it **0.6 s** late. The lens is over **3.4 m**, so the shot falls **60 cm** short.

The estimate trails the true position by another **0.1 s**. It reports **3.3 m**. The green truth trace is available because this is a simulation. An estimate alone would make the miss look **10 cm** larger. Set tracking lag to zero, rewind and replay the same four rows.

## The photo arrives late

Choose **Late photo**. The craft now follows the command exactly. The second exposure happens at **4.6 s**, when the lens has reached **4.6 m**. The offset is **+60 cm**. The truth line sits on the command while the gold markers have moved right.

Set trigger delay to zero and replay. Then try **0.6 s** for both delays. Every photo lands on target even though the aircraft still lags. The two errors cancel here because the command moves at constant speed.

## Check what the timestamp means

The experiment treats a camera event as the instant of exposure. A real log might timestamp a request or record feedback from the camera. The [PX4 camera trigger message](https://docs.px4.io/main/en/msg_docs/CameraTrigger) distinguishes those sources. Check the event definition and align the clocks before comparing the image with a [pose at capture time](/learn/robotics/sensor-timing#experiment).

To see how routes, camera views and replay fit into a larger simulator, explore the [Robotics Lab project](/work/robotics-lab).
