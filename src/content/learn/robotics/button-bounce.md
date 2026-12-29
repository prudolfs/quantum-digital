## Give the open switch a defined state

The start button connects a controller input to the return when pressed. The pin reads **low (0)**. When you let go, a **pull-up resistor** connects the input weakly to the positive supply so it reads **high (1)**. Without that resistor, the open input can float and pick up interference.

Choose **Float input** and inspect the first **10 ms**, before anyone presses the button. The extra transitions illustrate one possible noise pattern. Restore the pull-up, then replay the same two presses.

<!-- learn:experiment -->

## Count changes, not samples

The contacts briefly make and break as the button moves. With no filtering, the controller sees **six** transitions from high to low during two deliberate presses. A pull-up fixes the idle level, but the contacts still bounce.

The experiment samples once per **millisecond**. Every change starts a new timer. Accept the new state only if it lasts long enough, and count only a change into the pressed state. Gold dots mark counted presses.

```ts
if (rawPressed !== candidate) {
  candidate = rawPressed
  since = nowMs
}
if (candidate !== accepted && nowMs - since >= stableMs) {
  accepted = candidate
  if (accepted) presses++
}
```

## Catch a real second press

Set the interval to **5 ms**. After the last bounce at **16 ms**, the first press registers at **21 ms**. The release settles at **43 ms** and registers at **48 ms**. The second press settles at **62 ms** and registers at **67 ms**.

Now try **20 ms**. The release is interrupted at **59 ms**, just **16 ms** after it settled. The controller never accepts that release, so it treats the two presses as one. A longer delay trades responsiveness for noise rejection.

[Arduino’s debounce example](https://docs.arduino.cc/built-in-examples/digital/Debounce) shows the same timing idea with a physical pushbutton.
