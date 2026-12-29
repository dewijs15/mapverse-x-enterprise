# Desktop (Tauri v2) - scaffold only

This directory contains a minimal Tauri v2 configuration. Native binaries were not compiled or tested in this environment.

## Steps

```bash
npm install
npm run build
cd apps/desktop/src-tauri
cargo tauri build
```

## Notes

- No compiled Windows, macOS or Linux binary was produced here.
- Native multi-window workspace and deeper keyboard shortcut handling are not implemented beyond the web app.
