## Project a frame onto the plants

Look straight down at a flat **16 × 12 m** canopy. Each blue dot marks one photo. The camera takes four photos per pass, **4 m** apart, over three parallel passes. The shaded squares show the parts of the canopy inside the images. Gold marks the gaps.

The height is measured above the plants. Keep the **60°** field of view and raise the camera from **3 m** to **4 m**. Watch both coverage and detail.

<!-- learn:experiment -->

## Count the area once

The camera sees a square. Half of its viewing cone forms a right triangle, so **frame width = 2 × height × tan(view angle / 2)**.

At **3 m**, the frame is **3.46 m** wide. With the original **4 m** spacing the frames are separate. Each covers **12 m²**, so the twelve images cover **144 m²** out of **192 m²**, or **75%**.

At **4 m** the width grows to **4.62 m**. The images now overlap. The experiment clips them at the canopy edges and counts each patch once. Try **5 m** pass spacing. The outer passes reach the edges, yet strips reopen between them. Move them too close together and the outer edges go missing instead.

## Decide how much detail matters

A frame is **2,000 pixels** wide. Divide its width on the plants by that pixel count to get the [ground sampling distance](https://support.pix4d.com/hc/en-us/articles/202559809). Raising the camera changed the spacing from **1.73 mm/px** to **2.31 mm/px**. The same leaf now spans fewer pixels.

Try to cover the canopy at **2.1 mm/px** or finer. A wider lens can fill a gap, but it spreads the same pixels over more ground too. Full coverage here only means each patch appears in a frame. The model omits blur, lens distortion and leaves hiding other leaves.
