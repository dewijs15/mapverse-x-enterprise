# Android (Capacitor) - scaffold only

This directory contains a Capacitor configuration for wrapping the built web app. Native builds were not compiled or tested in this environment.

## Steps

```bash
npm run build
cd apps/android
npm install
npx cap add android
npx cap sync android
npx cap open android
```

## Notes

- Background navigation, foreground location services, native push, Android sharing intents, battery-optimised tracking and Android Auto are not implemented.
- The web app uses browser geolocation and Speech Synthesis only.
- Do not claim a tested APK from this scaffold.
