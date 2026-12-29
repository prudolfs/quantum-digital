## Find the same tip twice

Hold a finger out and close one eye at a time. The fingertip jumps against the background. Move it closer and the jump grows.

A calibrated stereo pair uses the same effect. After aligning the images so corresponding points sit on the same row, measure the horizontal shift between the two views. That shift in pixels is the **disparity**. Drag the point away and watch the two marks on the image rows converge. The overhead view exaggerates the camera spacing.

<!-- learn:experiment -->

## Turn pixels into metres

For this aligned pair, **depth = focal length × baseline / disparity**. Depth runs along the camera’s forward axis. The baseline is the distance between camera centres. Express focal length and disparity in pixels so the answer has the same unit as the baseline.

At **400 px** focal length and a **0.12 m** baseline, a plant **4 m** away gives **12 px** of disparity. If the matcher reports **13 px**, the depth estimate becomes **48 / 13 ≈ 3.69 m**. The plant appears **31 cm** too close.

## Make the same mistake farther away

Move the plant to **8 m**. The shift falls to **6 px**. An extra pixel now gives **48 / 7 ≈ 6.86 m**, an error of **1.14 m**. Try widening the baseline. A larger shift makes one pixel a smaller fraction of the measurement.

The experiment assumes both cameras can see the same tip. Leaves can hide one another, and a repeated row of seedlings can give several plausible matches. [OpenCV’s stereo example](https://docs.opencv.org/4.x/dd/d53/tutorial_py_depthmap.html) shows how a pair of images becomes a disparity map.
