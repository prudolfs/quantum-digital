## Predict the heading, then correct it

The rover turns **4°** each second. Its gyroscope reports **5°** each second. Adding those increments produces a smooth heading that drifts **10°** away from the simulated truth in **10 s**. An independent heading sensor gives noisy absolute readings, called fixes.

Replay the same ten fixes with different assumptions about uncertainty. The dashed line is the true heading, visible only for comparison. The filter never uses it.

<!-- learn:experiment -->

## Work through the first fix

The starting heading estimate is **0°** with variance **3 °²**. Variance measures uncertainty in squared units. Add the gyro increment of **5°** and its assumed step variance of **1 °²**. The prediction is **5°** with variance **4 °²**.

The first fix is **1°** and its assumed variance is also **4 °²**. A scalar Kalman update gives the fix half the weight. The difference between the fix and the prediction is **−4°**. Applying half that correction brings the estimate to **3°**.

```ts
const predicted = previousHeading + gyroIncrement
const prior = previousVariance + stepVariance
const gain = prior / (prior + fixVariance)
const heading = predicted + gain * (fix - predicted)
const variance = (1 - gain) * prior
```

## Decide which reading to trust

The updated variance is **2 °²**. Carry that into the next prediction. Raise the fix variance to **25 °²** and revisit the first second. The gain falls to about **0.14**, so the estimate stays closer to the gyro prediction. Raise the step variance instead and each fix has more influence.

With the original settings, the final estimate is about **40.84°**. Compare that with the gyro alone at **50°** and the true **40°**. Follow the [one-dimensional Kalman gain derivation](https://kalmanfilter.net/kalmanGain.html) for the weighting rule.

This small example assumes independent uncertainties and uses unwrapped headings. It corrects accumulated heading error without estimating the persistent gyro bias itself. A filter that explicitly tracks bias needs another state.
