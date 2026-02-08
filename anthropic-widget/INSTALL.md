# Installation Guide - Anthropic API Widget

Complete step-by-step installation instructions for the Anthropic API Widget.

## Method 1: Install Pre-built APK (Recommended)

### Step 1: Download APK

Download `app-release.apk` from:
- Location: `/home/arlo/.openclaw/workspace/anthropic-widget/app/build/outputs/apk/release/app-release.apk`
- Or from GitHub releases

### Step 2: Enable Unknown Sources

**Android 8.0+:**
1. Go to **Settings** → **Apps & notifications**
2. Tap **Advanced** → **Special app access**
3. Tap **Install unknown apps**
4. Select your browser or file manager
5. Enable **Allow from this source**

**Android 13+:**
- Android will prompt you when you try to install
- Just tap **Settings** in the prompt and enable

### Step 3: Install APK

1. Open your file manager or Downloads folder
2. Tap on `app-release.apk`
3. Tap **Install**
4. Wait for installation to complete
5. Tap **Done** (or **Open** to configure immediately)

### Step 4: Add Widget to Home Screen

1. Long-press on empty space on your home screen
2. Tap **Widgets**
3. Scroll to find **Anthropic Widget**
4. Long-press the widget and drag to your home screen
5. Position and resize as needed (3x2 grid recommended)

### Step 5: Configure API Key

1. Tap the widget (or open the "Anthropic Widget" app from app drawer)
2. Enter your Anthropic API key:
   - Get key from: https://console.anthropic.com/settings/keys
   - Format: `sk-ant-api...`
3. Select update interval (default: 15 minutes)
4. Tap **Test Connection** to verify
5. Tap **Save**

The widget will immediately fetch your data and update!

---

## Method 2: Build from Source

For developers or those who want to build from source.

### Prerequisites

Install required tools:

1. **Android Studio**
   - Download from: https://developer.android.com/studio
   - Version: Arctic Fox (2020.3.1) or later

2. **Java Development Kit (JDK)**
   ```bash
   # Check if installed
   java -version
   
   # Should show version 11 or higher
   # If not installed, download from:
   # https://adoptium.net/
   ```

3. **Android SDK**
   - Installed automatically with Android Studio
   - Or install command-line tools from:
   - https://developer.android.com/studio/command-line

### Build Steps

#### Option A: Using Android Studio (GUI)

1. **Open Project**
   ```bash
   # Open Android Studio
   # File → Open → Select anthropic-widget folder
   ```

2. **Sync Gradle**
   - Android Studio will automatically sync
   - Wait for "Gradle build finished" message

3. **Build APK**
   - Menu: **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
   - Wait for build to complete
   - Click "locate" in the notification

4. **Find APK**
   ```
   anthropic-widget/app/build/outputs/apk/debug/app-debug.apk
   ```

#### Option B: Using Command Line

1. **Navigate to Project**
   ```bash
   cd /home/arlo/.openclaw/workspace/anthropic-widget
   ```

2. **Make Gradle Wrapper Executable**
   ```bash
   chmod +x gradlew
   ```

3. **Build Debug APK**
   ```bash
   ./gradlew assembleDebug
   ```
   
   Or build release APK:
   ```bash
   ./gradlew assembleRelease
   ```

4. **Locate APK**
   ```bash
   # Debug build
   ls -lh app/build/outputs/apk/debug/app-debug.apk
   
   # Release build
   ls -lh app/build/outputs/apk/release/app-release-unsigned.apk
   ```

5. **Transfer to Phone**
   
   Via USB:
   ```bash
   adb install app/build/outputs/apk/debug/app-debug.apk
   ```
   
   Or copy file:
   ```bash
   # Email, cloud storage, or direct USB file transfer
   cp app/build/outputs/apk/debug/app-debug.apk ~/Downloads/
   ```

### Signing the APK (for Release)

If building for distribution, sign the APK:

1. **Generate Keystore** (first time only)
   ```bash
   keytool -genkey -v -keystore release.keystore \
     -alias anthropic-widget \
     -keyalg RSA -keysize 2048 -validity 10000
   ```

2. **Configure Signing in build.gradle**
   
   Edit `app/build.gradle`:
   ```gradle
   android {
       signingConfigs {
           release {
               storeFile file("../release.keystore")
               storePassword "your-password"
               keyAlias "anthropic-widget"
               keyPassword "your-password"
           }
       }
       buildTypes {
           release {
               signingConfig signingConfigs.release
               minifyEnabled false
           }
       }
   }
   ```

3. **Build Signed APK**
   ```bash
   ./gradlew assembleRelease
   ```

4. **Verify Signature**
   ```bash
   jarsigner -verify -verbose -certs \
     app/build/outputs/apk/release/app-release.apk
   ```

---

## Configuration

### Getting Your Anthropic API Key

1. Go to https://console.anthropic.com
2. Sign in to your account
3. Navigate to **Settings** → **API Keys**
4. Click **Create Key**
5. Copy the key (starts with `sk-ant-api`)
6. ⚠️ **Important**: Save it securely - you can't view it again!

### Update Interval Options

| Interval | Battery Impact | API Calls/Day |
|----------|----------------|---------------|
| 15 min   | Low-Medium     | ~96           |
| 30 min   | Low            | ~48           |
| 1 hour   | Very Low       | ~24           |
| 2 hours  | Minimal        | ~12           |

**Recommendation**: Start with 30 minutes, adjust based on your needs.

---

## Testing

### Test the Widget

1. **Initial Display**
   - Widget should show "Not Configured"
   - Tap widget to open settings

2. **Test API Connection**
   - Enter API key
   - Tap "Test Connection"
   - Should show: "✓ Connected! Balance: $X.XX"

3. **Save and Verify**
   - Tap "Save"
   - Widget should update within 5-10 seconds
   - Should display your actual balance and usage

4. **Manual Refresh**
   - Tap the 🔄 refresh button
   - Status should change to "Refreshing..."
   - Data should update

5. **Background Updates**
   - Wait for your configured interval
   - Widget should auto-update
   - Check "Updated: Xm ago" timestamp

### Troubleshooting

#### Widget not appearing in widget list
- Restart your device
- Reinstall the app
- Check that installation completed successfully

#### "Invalid API key" error
- Verify key format: `sk-ant-api...`
- Check for extra spaces
- Generate new key from Anthropic console

#### Widget not updating
- Open Settings → Apps → Anthropic Widget
- Ensure **Background data** is enabled
- Disable **Battery optimization** for the app
- Re-save configuration in app

#### Build errors
```bash
# Clean and rebuild
./gradlew clean
./gradlew assembleDebug --stacktrace
```

---

## Uninstallation

### Remove Widget and App

1. **Remove Widget from Home Screen**
   - Long-press the widget
   - Drag to "Remove" or tap X

2. **Uninstall App**
   - Settings → Apps → Anthropic Widget
   - Tap **Uninstall**
   
   Or:
   ```bash
   adb uninstall com.anthropic.widget
   ```

### Data Cleanup

All data (including API key) is automatically removed when you uninstall. No manual cleanup needed!

---

## Security Recommendations

✅ **DO:**
- Use a dedicated API key for the widget
- Set usage limits in Anthropic console
- Review API key permissions
- Keep app updated

❌ **DON'T:**
- Share your APK with others (contains your setup)
- Use your master API key
- Install from untrusted sources
- Disable HTTPS validation

---

## Getting Help

### Common Issues

**Q: Widget shows old data**
- Tap refresh button manually
- Check internet connection
- Verify update interval hasn't been increased

**Q: High battery usage**
- Increase update interval to 1-2 hours
- Check for multiple widget instances
- Ensure app isn't being force-stopped

**Q: Can't install APK**
- Check Android version (need 8.0+)
- Verify "Unknown sources" is enabled
- Try different file manager app

### Support Channels

- GitHub Issues: [your-repo-url]
- Email: [your-email]
- Documentation: README.md

---

## Next Steps

After installation:

1. ✅ Widget installed and configured
2. ✅ API key tested successfully
3. ✅ Data displaying correctly

**Optional Enhancements:**
- Add multiple widgets (different update intervals)
- Create home screen shortcut to settings
- Set up API usage alerts in Anthropic console
- Share feedback for future improvements!

---

Enjoy your new Anthropic API Widget! 🎉
