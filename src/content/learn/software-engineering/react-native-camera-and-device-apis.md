## Give device resources a lifecycle

Ask for permission when a person chooses the relevant feature. Handle a first request, denial, and a denial that requires changing system settings. Configure permission descriptions in the native build where the SDK requires them. Use a single live camera preview, and unmount it when the screen loses focus. Treat every scanned value as external input. Parse it before acting on it, and give the user a chance to inspect a destination before opening it. [Expo Camera](https://docs.expo.dev/versions/latest/sdk/camera/)

Use `expo-image-picker` for choosing or capturing media through system UI and `expo-camera` when you need an embedded preview. Use `expo-video` for playback and `expo-audio` for audio and recording in current projects. Those are the replacements for legacy `expo-av` APIs. Write to the media library only with the access needed for the action, and manage temporary capture files. [Expo Video](https://docs.expo.dev/versions/latest/sdk/video/) · [Expo Audio](https://docs.expo.dev/versions/latest/sdk/audio/)

For a map, keep the position and selection in app state and render them with a native map component. Request foreground location first. Continuous or background location needs its own permissions and a development build. Stop location subscriptions when the feature no longer needs them. For external pages, use the browser or a system browser sheet when possible. Embed a WebView only when in-app content warrants it, restrict destinations, and validate any messages received by the native app. [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/) · [Native maps in Expo](https://docs.expo.dev/versions/latest/sdk/map-view/)

<!-- learn:experiment react-native-camera-and-device-apis -->

## Example · Scan and copy a QR code

Use `npx expo install expo-camera expo-clipboard`. Replace `src/app/index.tsx` and try this on a device with a camera. The demo displays the first scan, unmounts the camera, and lets the user copy the result. [Expo Clipboard](https://docs.expo.dev/versions/latest/sdk/clipboard/)

```tsx
// src/app/index.tsx
import { useRef, useState } from 'react'
import { Linking, Text, View } from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import * as Clipboard from 'expo-clipboard'
import { useIsFocused } from 'expo-router'
import { Action, Copy, Heading, Page } from '../components/lab'

export default function ScannerScreen() {
  const focused = useIsFocused()
  const [permission, requestPermission] = useCameraPermissions()
  const [scanning, setScanning] = useState(false)
  const [value, setValue] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const scanLocked = useRef(false)

  async function begin() {
    setStatus('')
    try {
      const current = permission?.granted ? permission : await requestPermission()
      if (!current.granted) {
        setStatus('Camera permission is needed to scan a code.')
        return
      }
      scanLocked.current = false
      setValue(null)
      setScanning(true)
    } catch {
      setStatus('Camera access is unavailable.')
    }
  }

  async function copyResult() {
    if (value === null) return
    try {
      setStatus(await Clipboard.setStringAsync(value) ? 'Copied.' : 'Clipboard access was denied.')
    } catch {
      setStatus('Clipboard access is unavailable.')
    }
  }

  return (
    <Page>
      <Heading>QR scanner</Heading>
      {focused && scanning && permission?.granted ? (
        <>
          <View className="h-64 overflow-hidden rounded-md">
            <CameraView
              style={{ flex: 1 }}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onMountError={() => {
                setScanning(false)
                setStatus('Could not start the camera.')
              }}
              onBarcodeScanned={({ data }) => {
                if (scanLocked.current) return
                scanLocked.current = true
                setValue(data)
                setScanning(false)
              }}
            />
          </View>
          <Action label="Stop scanning" onPress={() => setScanning(false)} />
        </>
      ) : permission && !permission.granted && !permission.canAskAgain ? (
        <Action label="Open settings" onPress={() => {
          void Linking.openSettings().catch(() => setStatus('Open device or browser settings to grant access.'))
        }} />
      ) : (
        <Action label={value === null ? 'Scan a code' : 'Scan another code'} onPress={() => void begin()} />
      )}
      {value !== null && (
        <>
          <Copy>Scanned text</Copy>
          <Text selectable numberOfLines={5} className="rounded-md bg-white p-3 text-slate-900">{value}</Text>
          <Action label="Copy result" onPress={() => void copyResult()} />
        </>
      )}
      <Text accessibilityLiveRegion="polite" className="text-slate-700 dark:text-slate-200">{status}</Text>
    </Page>
  )
}
```

## Example setup

Use the practice project from [Expo, native components, and layout](/learn/software-engineering/react-native-expo-and-native-layout) and follow the file and dependency instructions in this lesson.
