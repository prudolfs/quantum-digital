# Phase 25 — Robotics

**25H · Publication review complete** · [Learn plan](../learn-plan.md#phase-25--robotics-from-electronics-to-drone-flight)

**Why does the rover restart when its wheels start turning?** The code worked with the wheels off the floor. Put the rover down, ask it to move and the lights blink out. Freeze that instant. Which changed first, the command, the current or the supply voltage?

Start with that mystery. Let the reader work backwards through a circuit, then forwards through a motor, a wheel, a sensor and a controller. Give the rover a job delivering a seed tray through a greenhouse. When the job changes to inspecting the canopy from above, swap the wheels for four rotors. The reader already knows what a noisy measurement and a limited actuator look like. Now a small tilt also costs altitude.

## Where Learn stops and Robotics Lab begins

Design for a reader with a minute to spare. Give them one prediction, a few controls and an immediate consequence they can measure. Put the signal, diagram and moving part on the same clock. A short equation and a visible assumption make the result explainable. Use detailed Blender artwork and readable annotations even when the underlying model is deliberately small.

A hover lesson needs one vertical axis. Save full vehicle configuration, sensor pipelines, route editors and multi-system scenarios for Robotics Lab. Where the connection helps, end a lesson with an optional link to the relevant [Robotics Lab work](/work/robotics-lab). Keep every challenge solvable on the page.

## How a reader enters

- **New to electronics.** Start at the virtual bench. Assume basic programming and no circuit knowledge. Introduce units, symbols and equations when they help predict the next measurement.
- **Returning to robotics.** Pick a path or a symptom such as a drifting rover, a doubled wall or a missed turn. Open each article with the short answer, then invite the reader to reproduce it.
- **Here for drones.** Jump straight to lesson 22. Start with a level craft and one thrust control. Link back to force, frames, feedback and sensor bias as they become relevant. No prior article completion, hardware or installation required.

Proposed subject copy for `/learn/robotics` is “Trace a signal from a circuit to a moving robot. Drive a rover, map a room and fly a quadcopter.” Use one Robotics row and one interactive hover preview in the existing Learn hero. Keep Resources in the directory only. Use the existing subject, path and article layouts with icons at every depth.

## 25A — Two prototypes to judge first

**The rover resets (lesson 4).** Show a cutaway rover, a simple circuit and a trace sharing one clock. Switch on a modeled load. With a 5 V source, 0.4 Ω of series resistance and a 2 A total load, the rail drops to 4.2 V. Mark the simulated reset threshold at 4.5 V. Ask the reader to find the largest resistance that keeps the rail at or above the line (0.25 Ω). Let them pin a trace and compare a second start. Label the assumed load and threshold as properties of this teaching model.

**Hold a hover (lesson 22).** A 1 kg craft hovers at 9.81 N in the ideal level model. Add a 200 g camera while keeping thrust fixed. Freeze after one second and reveal a drop of about 0.82 m from rest. Restore hover from rest with 11.772 N. Then try the same thrust while descending. Why does it keep sinking? Show the velocity arrow beside the force balance. Give the reader a brake and a reset so they can recover without precise timing.

For review, check whether a reader can predict the direction of change, reproduce the numbers, explain the surprising outcome and repeat the trial on a phone. Keep these as the actual first labs for their respective articles.

### 25A review

The [Robotics preview](/learn/robotics) sits immediately before Resources. Its fourth carousel slide asks the reader to compensate for a camera by adding 20% thrust. The subject, paths and articles are linked for review and marked `noindex`. They stay outside the sitemap and `/llms.txt` until publication. The catalog checks include both preview lessons.

- [x] [Rover power](/learn/robotics/rover-power#experiment). Play the start, pin the 0.40 Ω trace and change resistance to 0.25 Ω. The minimum rises from 4.20 V to 4.50 V. One more 0.01 Ω step trips the reset. Scrub the plot or timeline to inspect current and voltage together.
- [x] [Quadcopter flight](/learn/robotics/quadcopter-hover#experiment). Add the camera, let each second finish, then choose Match weight, Brake and Match weight again. The craft drops 0.82 m, keeps descending at 1.635 m/s, stops 3.27 m below the start and holds there. Compare with Hover from rest.
- [x] Check desktop and emulated mobile Chromium, light and dark themes, touch, keyboard, reduced motion, narrow layouts and stable lab height. The production build, 223 unit tests and 17 targeted browser checks passed. Three device-specific checks were skipped.

The artwork uses transparent orthographic Blender renders with SVG overlays for the moving rotors, vectors, circuit and traces. Regenerate the images with `blender -b -P scripts/learn/render-robotics.py`. Lessons 4 and 22 use the standard Markdown article, desktop lesson rail and mobile menu under [Electronics essentials](/learn/robotics/topics/electronics-essentials) and [Quadcopter flight](/learn/robotics/topics/quadcopter-flight). Both original preview bookmarks open the corresponding article experiment. Add future lessons to these same paths in curriculum order.

## Lesson map

Each numbered row is one article with one embedded experiment. The eight **Also** entries add an independent second question, bringing the proposal to **38 experiments in 30 articles**. Keep the primary experiment at `#experiment` and give secondary experiments stable named anchors.

### 25B — Electronics essentials

| #   | Reader question                    | Try it                                                                                                                                     |
| --- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Why does the LED stay dark?        | Close the return path in a current-limited virtual circuit. Reverse the LED and trace conventional current.                                |
| 2   | How much current flows?            | Change resistance at fixed voltage. Place a virtual voltmeter across the resistor and an ammeter in series. Compare V, A and W.            |
| 3   | Where does the voltage go?         | Move a probe along a series divider. **Also** connect a parallel load and explain why the reading changes.                                 |
| 4   | Why does the rover reset?          | Run the supply sag prototype. **Also** compare a brief pulse with a sustained load using a capacitor and a voltage trace.                  |
| 5   | Why does the button trigger twice? | Inspect floating and pulled-up inputs. Replay a bouncing switch and adjust the debounce interval until a real second press is lost.        |
| 6   | How does light become a number?    | Shade a virtual sensor, inspect the divider output and change the ADC reference. Identify clipping and quantization in the sampled signal. |

#### 25B review

[Electronics essentials](/learn/robotics/topics/electronics-essentials) now has six articles and eight experiments. The first rover experiment keeps its original anchor. Each of the two extra experiments has separate controls and reset state.

- [x] [LED circuit](/learn/robotics/led-circuit#experiment). Close the switch for 10 mA. Reverse the LED to block current without reopening the switch.
- [x] [Meter placement](/learn/robotics/measuring-current#experiment). Exchange the voltmeter for an ammeter. Doubling 500 Ω to 1,000 Ω halves the power from 50 mW to 25 mW at 5 V.
- [x] [Divider probe](/learn/robotics/voltage-divider#experiment) and [parallel load](/learn/robotics/voltage-divider#experiment-divider-load). Read 2.5 V at the tap, then connect a 10 kΩ load for 1.67 V.
- [x] [Rover power](/learn/robotics/rover-power#experiment) and [capacitor pulse](/learn/robotics/rover-power#experiment-capacitor-pulse). A 100 mF capacitor keeps the model above 4.5 V for a 20 ms pulse. A 120 ms pulse trips the reset.
- [x] [Button bounce](/learn/robotics/button-bounce#experiment). Compare the floating and pulled-up input. A 5 ms stability requirement turns six falling edges into two presses. At 20 ms the release is lost.
- [x] [Light sensor](/learn/robotics/light-sensor#experiment). Compare 49% and 50% shade in the same bin, then reduce the reference in full light to see clipping.

Verified the production build, 228 unit tests and 19 targeted browser checks with three device-specific skips. The desktop and emulated mobile checks covered 320 px, both themes, keyboard and touch, stable lab height, article navigation, reset and the published catalog plus preview articles. Robotics remains excluded from the sitemap and `/llms.txt` during review.

### 25C — Motors and feedback

| #   | Reader question                         | Try it                                                                                                                                                                               |
| --- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 7   | How does a small signal switch a motor? | Trace separate control and motor current paths through a transistor. Pause at switch-off and follow the inductive current through a flyback diode.                                   |
| 8   | How does a wheel reverse?               | Choose valid H-bridge states and compare drive, coast and brake. **Also** vary PWM duty at fixed load and compare the pulse train with wheel speed.                                  |
| 9   | Why does the wheel slow down uphill?    | Change slope and gearing. Compare torque, speed, current and mechanical power as the motor approaches stall.                                                                         |
| 10  | How fast is the wheel really turning?   | Count encoder edges over different windows. Compare fast updates with coarse estimates at low speed.                                                                                 |
| 11  | Why does speed oscillate?               | Add a load step and tune P, I and D separately. Plot target, measured speed and command. **Also** clamp the output and compare recovery with and without integral windup protection. |

#### 25C review

[Motors and feedback](/learn/robotics/topics/motors-and-feedback) follows Electronics essentials. Five articles use seven experiments to connect a motor command to wheel motion, measurement and correction. The models isolate individual effects, so their constants describe each exercise independently.

- [x] [Switch-off](/learn/robotics/motor-switch#experiment). Choose Before, then At zero. The diode takes the winding’s 2 A. At 2 ms the current has dropped to about 0.74 A.
- [x] [H-bridge](/learn/robotics/motor-bridge#experiment) and [PWM](/learn/robotics/motor-bridge#experiment-motor-pwm). Compare coast and brake from the same initial speed. At 50% duty the second experiment gives 3 V average and 30 rpm under its fixed load.
- [x] [Gearing](/learn/robotics/motor-gearing#experiment). At 20°, change the reduction from 4:1 to 2:1. The wheel stalls at 2 A and delivers zero mechanical power.
- [x] [Encoder windows](/learn/robotics/wheel-encoder#experiment). At 15 rpm the 100 ms estimates alternate between 0 and 30 rpm. At 500 ms they alternate between 12 and 18 rpm.
- [x] [Speed control](/learn/robotics/wheel-feedback#experiment) and [windup protection](/learn/robotics/wheel-feedback#experiment-motor-windup). Adjust each gain, then compare the limited controller at 4 s. Conditional integration brings speed down from 74.6 to 60.8 rpm in the comparison.

The production build, type check, lint, formatting, 234 unit tests and 21 targeted browser checks passed. Three device-specific checks were skipped. Desktop and emulated mobile Chromium covered navigation, stable lab heights, keyboard and touch, independent resets and all 143 experiment anchors across 109 articles, including previews. Robotics now has 12 articles and 16 experiments.

### 25D — Mobile robots

| #   | Reader question                             | Try it                                                                                                                                                                       |
| --- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 12  | Why does the rover turn in an arc?          | Set left and right wheel speeds. Change track width and predict the turning radius. Include straight travel and a spin in place.                                             |
| 13  | Where is the obstacle relative to the map?  | Move a range sensor on the chassis, rotate the rover and transform the same hit through sensor, body and world frames.                                                       |
| 14  | Why does the rover miss its starting point? | Drive a square with unequal wheel radii. Compare wheel odometry with simulated truth. **Also** introduce a single patch of slip and distinguish it from a calibration error. |
| 15  | Why is a good measurement sometimes wrong?  | Delay a stamped range reading while the rover moves. Compare the map using the pose at capture time and at receipt.                                                          |
| 16  | Which sensor should we trust?               | Combine a drifting gyro heading with noisy absolute fixes. Change uncertainty and inspect how a scalar Kalman update weights each observation.                               |

#### 25D review

[Mobile robots](/learn/robotics/topics/mobile-robots) follows Motors and feedback. Five articles use six experiments to follow one simulated rover from wheel speeds to a heading estimate. Each experiment isolates a source of motion or measurement error.

- [x] [Differential drive](/learn/robotics/differential-drive#experiment). Set the wheels to 20 and 40 cm/s. Widen the track from 40 to 60 cm and watch the turning radius grow from 60 to 90 cm. Try straight travel and a spin in place.
- [x] [Sensor frames](/learn/robotics/sensor-frames#experiment). Mount the sensor 20 cm forward and measure 1 m. Turning the rover from east to north moves the mapped hit from (3.2, 1) to (2, 2.2) m.
- [x] [Wheel odometry](/learn/robotics/wheel-odometry#experiment) and [slip](/learn/robotics/wheel-odometry#experiment-wheel-slip). With a 3% larger right wheel, heading error accumulates to 39.8° over the square. With 25% slip on the second leg, the error changes only on the patch and stays at −14.3°. The final position errors are 0.90 m and 0.52 m respectively.
- [x] [Sensor timing](/learn/robotics/sensor-timing#experiment). At 100 cm/s with 500 ms of delay, the receipt pose puts the wall at 4.5 m. Switch to the capture pose to recover 4 m.
- [x] [Heading fusion](/learn/robotics/heading-fusion#experiment). Equal variances give the first fix a gain of 0.5. The 5° prediction and 1° fix yield a 3° estimate. Increase the fix variance to give the prediction more weight.

The production build, type check, lint, formatting, 240 unit tests and 23 targeted browser checks passed. Three device-specific checks were skipped. Desktop and emulated mobile Chromium covered navigation, stable lab heights, keyboard and touch, independent resets and all 149 experiment anchors across 114 articles, including previews. Robotics now has 17 articles and 22 experiments.

### 25E — Perception and navigation

| #   | Reader question                     | Try it                                                                                                                                                        |
| --- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 17  | What can a range scan tell us?      | Sweep a lidar beam across a doorway. Mark traversed, occupied and unobserved cells, then move behind the wall.                                                |
| 18  | How do two cameras measure depth?   | Drag a point away from a stereo pair. Compare disparity and depth error after shifting one match by a pixel.                                                  |
| 19  | Why does one wall appear twice?     | Replay a drifting pose estimate and its map. Accept a verified loop closure and watch earlier poses move. **Also** test a false match between similar aisles. |
| 20  | Can the rover fit through that gap? | Widen the footprint and inflate obstacles on a costmap. Compare the shortest grid route with a route the chassis can follow.                                  |
| 21  | Why does the rover cut corners?     | Change lookahead on a path through the greenhouse. Compare cross-track error and delivery time. Block the aisle to see when tracking needs a new plan.        |

#### 25E review

[Perception and navigation](/learn/robotics/topics/perception-and-navigation) follows Mobile robots. Five articles and six experiments take the rover from a first scan of the greenhouse to a delivery through two bends. Each model isolates one decision. The tracker follows a supplied route and stops at a blockage. It leaves replanning to the planner.

- [x] [Lidar](/learn/robotics/lidar-scan#experiment). Sweep the doorway from both sides. The combined map shows 28 occupied cells, up from 19 on the first scan. Find the shelf that was hidden by the wall.
- [x] [Stereo depth](/learn/robotics/stereo-depth#experiment). Keep the 12 cm baseline and a one-pixel error. Drag the point from 4 to 8 m. The depth error grows from 0.31 to 1.14 m.
- [x] [Loop closure](/learn/robotics/loop-closure#experiment) and [false match](/learn/robotics/loop-closure#experiment-false-match). Accept A to remove 0.80 m of drift. Force B in the second replay to see an exact match leave the rover 2 m from its true position.
- [x] [Costmap](/learn/robotics/costmap#experiment). A 60 cm tray touches the edges of the direct passage. The footprint changes the shortest route from 4.4 to 7.2 m. At 100 cm neither passage works.
- [x] [Path tracking](/learn/robotics/path-tracking#experiment). Increase lookahead from 0.5 to 2.5 m. Delivery time drops from 11.70 to 10.30 s as peak error rises from 10 to 69 cm. Block the final aisle and check that the rover stops.

The production build, type check, lint, formatting, 246 unit tests and 25 targeted browser checks passed. Three device-specific checks were skipped. Desktop and emulated mobile Chromium covered navigation, stable lab heights, keyboard and touch, independent resets and all 155 experiment anchors across 119 articles, including previews. Robotics now has 22 articles and 28 experiments. The shared bench controls stay disabled until hydration so an early click cannot be lost.

### 25F — Quadcopter flight

| #   | Reader question                        | Try it                                                                                                                                                                    |
| --- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 22  | How much thrust holds a hover?         | Run the payload challenge. Compare balanced forces with zero velocity.                                                                                                    |
| 23  | Why does flying forward cost altitude? | Tilt the thrust vector and resolve its vertical and horizontal components. **Also** yaw 90° and compare body-forward with map-forward commands.                           |
| 24  | Which rotors make the craft turn?      | Inspect an X frame with labeled rotation directions. Change paired rotor thrusts and compare roll, pitch and reaction torque for yaw. Show the motor limits.              |
| 25  | Why does a position command take time? | Step through position, velocity, attitude and body-rate targets on one timeline. Add lag to the inner loop and locate the first tracking error.                           |
| 26  | Why does the horizon slowly tilt?      | Inject gyro bias and compare integrated attitude with a complementary filter. Accelerate sideways to expose the limits of using the accelerometer as a gravity reference. |

#### 25F review

[Quadcopter flight](/learn/robotics/topics/quadcopter-flight) keeps the original payload challenge and adds four articles with five experiments. The force diagrams, mixer, feedback timeline and level test rig each isolate a different part of flight. All use simulated inputs.

- [x] [Hover](/learn/robotics/quadcopter-hover#experiment). Add the camera. After the first second, matching weight preserves a downward speed of 1.635 m/s. Brake, then match weight again to hold the new height.
- [x] [Tilt](/learn/robotics/quadcopter-tilt#experiment) and [yaw](/learn/robotics/quadcopter-tilt#experiment-quadcopter-yaw). At 30° the craft loses 0.66 m in one second. Hold height raises total thrust to 11.33 N. At 90° yaw, body forward points east while map north stays fixed.
- [x] [Rotor mixing](/learn/robotics/rotor-mixing#experiment). A 1 N pair change gives 60 N·cm of roll or pitch torque and 8 N·cm of yaw torque. Raise the base to 3.5 N to clip two rotors and reduce total thrust to 13 N.
- [x] [Flight control](/learn/robotics/flight-control#experiment). At 0.05 s increase rate lag from 50 to 350 ms. The response falls from 36.1 to 7.8°/s. Compare the four traces at 1 s to see how the lag propagates.
- [x] [Horizon drift](/learn/robotics/horizon-drift#experiment). At 6 s, 1% correction reduces the estimate from 3° of gyro drift to 0.49°. Add a sideways push. The rig stays level but the filter reports 10.47° at 4 s.

The production build, type check, lint, formatting, 252 unit tests and 27 targeted browser checks passed. Three device-specific checks were skipped. Desktop and emulated mobile Chromium covered stable lab heights, touch, keyboard, resets and navigation. The catalog check reached all 160 experiments across 123 articles, including previews. A further 32 direct visits verified secondary links at 320 and 1280 px after correcting scroll placement for streamed figures. Robotics now has 26 articles and 33 experiments.

### 25G — Drone missions

| #   | Reader question                       | Try it                                                                                                                                                                                           |
| --- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 27  | Can the craft follow these waypoints? | Drag a waypoint around the greenhouse. Compare a sharp polyline with a trajectory limited by speed and acceleration. Scrub the tightest turn.                                                    |
| 28  | Did the camera see every plant?       | Change altitude, lens angle and route spacing. Project image footprints onto a flat canopy and inspect uncovered strips and loss of detail.                                                      |
| 29  | Is there enough energy to return?     | Compare two routes using a supplied power curve, elapsed time and a simulated reserve. **Also** change the return headwind and revisit the turnaround decision.                                  |
| 30  | Why did the inspection miss a row?    | Replay an original simulated flight log. Align commands, estimated pose, truth and camera triggers. Distinguish tracking lag from a late trigger, change one setting and rerun the same mission. |

#### 25G review

[Drone missions](/learn/robotics/topics/drone-missions) follows Quadcopter flight. Four articles and five experiments follow a greenhouse inspection from the first waypoint to the camera log. The motion, image coverage and energy models are independent exercises. The power curve and reserve are invented for the simulation.

- [x] [Waypoints](/learn/robotics/drone-waypoints#experiment). Choose Turn. The curved trajectory passes 0.71 m inside the waypoint at 1.68 m/s. Drag the point onto the straight line and check that acceleration falls to zero.
- [x] [Camera coverage](/learn/robotics/camera-coverage#experiment). Raise the camera from 3 to 4 m. Coverage rises from 75% to 100% as ground sampling distance increases from 1.73 to 2.31 mm/px. Set the passes 5 m apart to reopen gaps.
- [x] [Return energy](/learn/robotics/return-energy#experiment) and [headwind](/learn/robotics/return-energy#experiment-return-headwind). At 4 m/s, the direct route leaves 3.33 Wh above reserve. A 2 m/s return headwind uses that margin. Increase the headwind to 3 m/s and move the turnaround to 140 m to recover 0.28 Wh.
- [x] [Inspection log](/learn/robotics/inspection-log#experiment). Compare the second exposure in Lag and Late photo. The offset changes from −60 to +60 cm. Remove the trigger delay in Late photo and rerun to centre all four photos.

The production build, type check, lint, formatting, 258 unit tests and 29 targeted browser checks passed. Three device-specific checks were skipped. Desktop and emulated mobile Chromium covered stable lab heights, touch, keyboard, resets, navigation and direct experiment links. The catalog check reached all 165 experiments across 127 articles, including previews. Robotics now has 30 articles and 38 experiments.

## Teaching and implementation choices

- Reuse the greenhouse floor plan, rover and camera across paths. Draw on the [Robotics Lab case material](../../src/content/work-exploration-stories.ts) for the rover, stereo views and drone planner. Create small independent simulations with known answers. Label invented traces, simplified dynamics and ground truth clearly.
- Link to Animation and physics on [elapsed time](/learn/animation-and-physics/position-velocity-and-time), [rotation](/learn/animation-and-physics/motion-coordinate-rotation) and [pathfinding](/learn/animation-and-physics/advanced-pathfinding). Spend article space on the new constraint, such as a sensor offset or a vehicle footprint. Keep manipulation, learned policies and full autopilot setup for a later proposal.
- Write deterministic TypeScript models with explicit units, fixed simulation steps, seeded noise and documented coordinate conventions. Keep code, figures and prose on the same inputs. Explain how body and world axes differ before showing a ROS or flight-stack convention.
- Use SVG for inspectable circuits, D3 for linked traces, PixiJS for dense map updates and Three.js with Blender assets for spatial questions. Use existing Learn controls and Motion. Prefer direct manipulation with keyboard equivalents, a visible result and reset. Offer stepping, pause and replay when timing matters.
- Keep the drone labs in simulation. Distinguish the level-flight exercise, ideal motor mixer and simplified filters from a real autopilot. The mission reserve is an input to an exercise, never a real flight recommendation.

## Reference plan

Use public sources to check mechanisms and name the version used for any tool-specific example. Recheck supported combinations at implementation and publication. Keep the core explanations independent of tool versions.

- **Electronics.** [All About Circuits](https://www.allaboutcircuits.com/TEXTBOOK/product/dc-circuits/) for DC circuits and [Arduino analog I/O](https://docs.arduino.cc/micropython/micropython-course/course/analog) for sampling and PWM. Check component-specific examples against the manufacturer's data sheet before writing them.
- **Robots.** Use [Modern Robotics](https://modernrobotics.northwestern.edu/nu-gm-book-resource/) for motion and control, [Nav2 environmental representation](https://docs.nav2.org/jazzy/getting_started/navigation_concepts/environmental_representation/) for costmaps and [Gazebo’s ROS compatibility guide](https://gazebosim.org/docs/latest/ros_installation/) for optional simulator notes. Start the compatibility review with ROS 2 Lyrical and Gazebo Jetty.
- **Drones.** Compare the teaching loops against [PX4 controller diagrams](https://docs.px4.io/v1.18/en/flight_stack/controller_diagrams) and use the [simulation guide](https://docs.px4.io/main/en/simulation/) to scope an optional software-in-the-loop comparison. Verify flight-stack compatibility separately from the ROS examples.

## 25H — Ready for publication

- [x] Check numerical fixtures and limiting cases, including zero speed, equal wheel speeds, delayed observations, actuator saturation and level hover. Reproduce the two prototype results by hand.
- [x] Verify every article has a working experiment, every secondary lab tests a separate prediction and all example links land beside the relevant explanation. Check stable URLs, lesson order, sidebar, breadcrumbs and related experiments.
- [x] Review desktop and phone including 320 px, both themes, keyboard, touch and reduced motion. Reserve scene dimensions, defer heavy graphics and pause offscreen work. Check reading position under delayed and failed imports. Server-render article text and useful opening figures.
- [x] Review each slice before release. At publication, verify the directory, carousel, homepage copy, sitemap, `/llms.txt`, metadata and relevant assistant references. Keep the header focused on Work and Services. Leave drafts undiscoverable.

### 25H review

[Robotics](/learn/robotics) is ready for deployment. The local production build includes six paths, 30 articles and 38 experiments. This review covers the build. Live deployment and search engine indexing remain unverified.

**Numerical checks.** With a 5 V source, 2 A through 0.4 Ω drops 0.8 V and leaves 4.2 V. The largest resistance that leaves 4.5 V is (5 − 4.5) / 2 = 0.25 Ω. Adding the 200 g camera gives a weight of 1.2 × 9.81 = 11.772 N. Keeping 9.81 N of thrust gives (9.81 − 11.772) / 1.2 = −1.635 m/s². From rest, half that acceleration times one second squared gives −0.8175 m. Matching weight then preserves −1.635 m/s. Unit tests also cover straight travel, a stationary turn, zero delay, stalled motors, saturation, level flight and reserve depletion.

**Reading sequence.** The desktop and mobile menus match each path’s order. The review checks breadcrumbs, previous and next links, related experiments and internal example anchors. The eight second experiments isolate divider loading, capacitor discharge, PWM duty, integral windup, wheel slip, false loop closure, yaw and return headwind. The original rover and hover bookmarks still open the corresponding experiments. The final inspection replay links to the larger Robotics Lab project.

**Interaction and accessibility.** Automated axe and overflow checks found no violations on the 37 Robotics pages at 320 px in light mode and 1280 px in dark mode with reduced motion. Chromium tests cover keyboard, touch, independent resets and direct links. Delaying or blocking the mission module preserved the following paragraph’s position. The replay paused offscreen and resumed in view. Loading the inspection article did not request the mobile robot, navigation or flight lab bundles. Server HTML contains the article text and opening figures.

**Discovery and chat.** All 156 Learn URLs, including 37 for Robotics, match the sitemap and `/llms.txt`. The catalog has 127 articles and 165 experiments. Browser checks cover canonical URLs, crawl directives, authorship, LearningResource metadata and experiment anchors. Robotics appears before Resources and in the carousel. Resources stays out of the carousel. The homepage mentions Robotics and the header stays focused on Work and Services. The project assistant and MCP share selected notes on electronics, navigation and drones. They distinguish educational simulations from portfolio and client work.

**Verification.** Production build, type check, lint, formatting and 258 unit tests passed. The Learn, discovery, homepage, chat and Robotics browser checks recorded 158 passes and six device-specific skips. Accessibility checks used desktop and emulated mobile Chromium.
