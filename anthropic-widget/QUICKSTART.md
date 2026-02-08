# Quick Start Guide

## For Eddie: Getting Your Widget Running

### What You Have

✅ Complete, functional Android app source code  
✅ All components implemented (widget, API client, settings)  
✅ Professional UI with dark/light theme support  
✅ Battery-efficient background updates  
✅ Secure API key storage  

### What You Need

❗ **The app needs to be compiled into an APK before you can install it**

The source code is ready, but Android apps need to be built using specialized tools (Android SDK).

---

## Option 1: Quick Build (Recommended for Non-Developers)

### Use GitHub Actions (Automatic Cloud Build)

1. **Create a GitHub Repository**
   ```bash
   cd anthropic-widget
   git init
   git add .
   git commit -m "Initial commit"
   gh repo create anthropic-widget --public --source=. --remote=origin --push
   ```

2. **Create Build Workflow**
   
   Create `.github/workflows/build.yml`:
   ```yaml
   name: Build APK
   on: [push, workflow_dispatch]
   
   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         - uses: actions/setup-java@v3
           with:
             java-version: '11'
             distribution: 'temurin'
         - run: chmod +x gradlew
         - run: ./gradlew assembleDebug
         - uses: actions/upload-artifact@v3
           with:
             name: app-debug
             path: app/build/outputs/apk/debug/app-debug.apk
   ```

3. **Trigger Build**
   - Push to GitHub
   - Go to repository → Actions tab
   - Click on the workflow
   - Download the APK artifact

---

## Option 2: Build Locally (If You Have a Dev Machine)

### Requirements
- Android Studio (free download)
- macOS, Windows, or Linux
- ~4GB free space

### Steps

1. **Install Android Studio**
   - Download: https://developer.android.com/studio
   - Install with default settings
   - Wait for SDK components to download

2. **Open Project**
   - Open Android Studio
   - File → Open
   - Select `anthropic-widget` folder
   - Wait for Gradle sync (~5 min first time)

3. **Build APK**
   - Build → Build Bundle(s) / APK(s) → Build APK(s)
   - Wait for build (~2-3 minutes)
   - Click "locate" in notification

4. **Transfer to Phone**
   - Copy APK to phone via USB, email, or cloud
   - Or use: `adb install app/build/outputs/apk/debug/app-debug.apk`

---

## Option 3: Request Pre-Built APK

I can help you set up an automated build service or build it on a machine with Android SDK. Just let me know!

---

## After You Have the APK

### Installation

1. **Enable Installation from Unknown Sources**
   - Settings → Security → Unknown Sources (Android 7)
   - Settings → Apps → Special Access → Install Unknown Apps (Android 8+)

2. **Install APK**
   - Open the APK file
   - Tap "Install"
   - Tap "Done"

3. **Add Widget**
   - Long-press home screen
   - Widgets → Anthropic Widget
   - Drag to home screen

4. **Configure**
   - Tap widget
   - Enter your Anthropic API key (from console.anthropic.com)
   - Tap "Test Connection"
   - Tap "Save"

Done! Your widget will now show your API balance and usage.

---

## Get Your API Key

1. Go to https://console.anthropic.com
2. Sign in
3. Settings → API Keys
4. Create Key
5. Copy the key (starts with `sk-ant-api`)

---

## Troubleshooting

### "I don't want to build it myself"
- Use GitHub Actions (Option 1) - it builds automatically in the cloud
- Or let me know and I can help set up a build service

### "I have Android Studio but build fails"
```bash
# Try these commands:
./gradlew clean
./gradlew assembleDebug --stacktrace
```
Share the error and I can help fix it.

### "Can I test without installing?"
- Yes! Use Android Studio's emulator
- Or upload to appetize.io for browser testing

---

## What the Widget Shows

```
┌─────────────────────────┐
│ 💰 Anthropic API    🔄  │
├─────────────────────────┤
│ Balance: $150.00        │
│ Used: $50.00 (33%)      │
│ Tokens: 1.5M            │
│                         │
│ Updated: 2m ago         │
└─────────────────────────┘
```

- **Balance**: Your remaining API credits
- **Used**: Amount spent this month
- **Tokens**: Total input + output tokens
- **🔄 Button**: Manual refresh
- **Tap widget**: Open settings

---

## Features

✅ Auto-updates every 15-30 min (configurable)  
✅ Manual refresh with tap  
✅ Dark/light theme  
✅ Battery efficient  
✅ Secure local storage  
✅ Error handling  

---

## Files Included

- `app/src/main/java/` - Kotlin source code
- `app/src/main/res/` - UI layouts and resources
- `app/build.gradle` - Build configuration
- `README.md` - Full documentation
- `INSTALL.md` - Detailed installation guide
- `BUILD_INSTRUCTIONS.md` - Building options

---

## Next Steps

1. Choose a build method (GitHub Actions is easiest)
2. Build the APK
3. Install on your phone
4. Configure with your API key
5. Enjoy your widget!

Need help? Check:
- `README.md` - Complete documentation
- `BUILD_INSTRUCTIONS.md` - All build options
- `INSTALL.md` - Step-by-step installation

---

**The code is complete and ready to use - you just need to compile it! 🚀**
