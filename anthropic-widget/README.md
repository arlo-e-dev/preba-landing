# Anthropic API Widget for Android

A home screen widget that displays your Anthropic API balance and usage statistics in real-time.

## Features

- 💰 **Balance Display**: Shows remaining API credit balance
- 📊 **Usage Tracking**: Current month usage amount and percentage
- 🔢 **Token Counting**: Displays total input/output tokens used
- 🔄 **Auto-Refresh**: Configurable background updates (15min - 2hr intervals)
- 👆 **Tap to Refresh**: Manual refresh by tapping the refresh button
- 🎨 **Theme Support**: Automatically adapts to light/dark mode
- 🔋 **Battery Efficient**: Smart polling with exponential backoff on errors
- 🔒 **Secure**: API key stored locally, all communication over HTTPS

## Screenshot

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

## Requirements

- Android 8.0 (API 26) or higher
- Internet connection
- Anthropic API key (get from [console.anthropic.com](https://console.anthropic.com))

## Installation

See [INSTALL.md](INSTALL.md) for detailed installation instructions.

### Quick Start

1. Download `app-release.apk` from the releases
2. Enable "Install from Unknown Sources" in Android settings
3. Install the APK
4. Add widget to home screen
5. Configure with your Anthropic API key

## Configuration

### Initial Setup

1. After installing, open the "Anthropic Widget" app
2. Enter your Anthropic API key (starts with `sk-ant-api`)
3. Select update interval (15min, 30min, 1hr, or 2hr)
4. Tap "Test Connection" to verify
5. Tap "Save"

### Updating Settings

- Tap the widget on your home screen to open settings
- Modify API key or update interval as needed
- Changes take effect immediately

## API Integration

The widget uses the Anthropic Organization Usage API:

```bash
GET https://api.anthropic.com/v1/organization/usage
Headers:
  x-api-key: YOUR_API_KEY
  anthropic-version: 2023-06-01
```

**Response Format:**
```json
{
  "balance": {
    "amount": "150.00",
    "currency": "USD"
  },
  "usage": {
    "this_month": {
      "amount": "50.00",
      "tokens_input": 1000000,
      "tokens_output": 500000
    }
  }
}
```

## Security & Privacy

- ✅ API key stored locally on your device (encrypted SharedPreferences)
- ✅ All network communication over HTTPS
- ✅ No third-party analytics or tracking
- ✅ No data collection or transmission to external servers
- ✅ Open source - you can review all code

## Troubleshooting

### Widget shows "Not Configured"
- Tap the widget to open settings
- Enter your API key and save

### Widget shows "Error: Invalid API key"
- Verify your API key is correct
- Check it starts with `sk-ant-api`
- Ensure the key has proper permissions in Anthropic console

### Widget shows "Network error"
- Check your internet connection
- Verify you can reach api.anthropic.com
- Try manual refresh

### Widget not updating
- Open app settings and re-save configuration
- Check that background data is enabled for the app
- Ensure battery optimization is disabled for the app

## Building from Source

### Prerequisites

- Android Studio Arctic Fox or later
- JDK 11 or higher
- Android SDK 34
- Gradle 8.2+

### Build Steps

```bash
# Clone or extract source
cd anthropic-widget

# Build debug APK
./gradlew assembleDebug

# Build release APK (unsigned)
./gradlew assembleRelease

# Output location
ls app/build/outputs/apk/release/app-release.apk
```

### Signing the APK

For production use, sign the APK with your keystore:

```bash
# Generate keystore (first time only)
keytool -genkey -v -keystore release.keystore \
  -alias anthropic-widget -keyalg RSA -keysize 2048 -validity 10000

# Sign APK
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 \
  -keystore release.keystore \
  app/build/outputs/apk/release/app-release-unsigned.apk \
  anthropic-widget

# Verify signature
jarsigner -verify -verbose -certs app-release.apk
```

## Project Structure

```
anthropic-widget/
├── app/
│   ├── src/main/
│   │   ├── java/com/anthropic/widget/
│   │   │   ├── AnthropicWidget.kt      # Widget provider
│   │   │   ├── ApiService.kt           # API client
│   │   │   ├── UpdateWorker.kt         # Background worker
│   │   │   └── SettingsActivity.kt     # Configuration UI
│   │   ├── res/
│   │   │   ├── layout/
│   │   │   │   ├── widget_layout.xml
│   │   │   │   └── activity_settings.xml
│   │   │   ├── xml/
│   │   │   │   └── widget_info.xml
│   │   │   └── values/
│   │   │       ├── strings.xml
│   │   │       └── colors.xml
│   │   └── AndroidManifest.xml
│   └── build.gradle
├── build.gradle
├── settings.gradle
├── README.md
└── INSTALL.md
```

## Technical Details

### Components

- **AnthropicWidget**: AppWidgetProvider that handles widget lifecycle
- **ApiService**: HTTP client for Anthropic API (using HttpsURLConnection)
- **UpdateWorker**: WorkManager worker for periodic background updates
- **SettingsActivity**: Configuration UI for API key and preferences

### Storage

Settings stored in SharedPreferences:
- `api_key`: Encrypted API key
- `update_interval`: Update frequency in minutes
- `balance`, `usage`, `tokens_in`, `tokens_out`: Cached data
- `last_update`: Timestamp of last successful fetch
- `error`: Last error message (if any)

### Background Updates

- Uses WorkManager for reliable background execution
- Respects Doze mode and App Standby
- Exponential backoff on failures
- Requires network connectivity

## License

MIT License - see LICENSE file for details

## Credits

Built for Eddie's API monitoring needs 🚀

## Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Contact: [your-email@example.com]

## Changelog

### Version 1.0 (2026-02-07)
- Initial release
- Basic balance and usage display
- Configurable update intervals
- Dark/light theme support
- Manual refresh capability
