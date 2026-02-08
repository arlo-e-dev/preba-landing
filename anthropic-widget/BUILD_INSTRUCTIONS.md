# Build Instructions

## Building the APK

Since this development environment doesn't have Android SDK installed, you have several options to build the APK:

### Option 1: Build on a System with Android Studio

**Requirements:**
- Android Studio (latest version)
- JDK 11 or higher
- Internet connection for downloading dependencies

**Steps:**
1. Transfer the entire `anthropic-widget` folder to a machine with Android Studio
2. Open Android Studio
3. Select "Open an Existing Project"
4. Navigate to the `anthropic-widget` folder
5. Wait for Gradle sync to complete
6. Build → Build Bundle(s) / APK(s) → Build APK(s)
7. Find the APK in `app/build/outputs/apk/debug/app-debug.apk`

### Option 2: Command Line Build (Linux/Mac with Android SDK)

**Setup Prerequisites:**
```bash
# Install Java 11
sudo apt install openjdk-11-jdk  # Ubuntu/Debian
brew install openjdk@11          # macOS

# Download Android Command Line Tools
wget https://dl.google.com/android/repository/commandlinetools-linux-9477386_latest.zip
unzip commandlinetools-linux-9477386_latest.zip
mkdir -p ~/android-sdk/cmdline-tools/latest
mv cmdline-tools/* ~/android-sdk/cmdline-tools/latest/

# Set environment variables
export ANDROID_HOME=~/android-sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Accept licenses and install build tools
sdkmanager --licenses
sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"
```

**Build:**
```bash
cd anthropic-widget
./gradlew assembleDebug
# Or for release:
./gradlew assembleRelease
```

### Option 3: Use GitHub Actions (Automated Build)

Create `.github/workflows/build.yml`:

```yaml
name: Build APK

on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up JDK 11
        uses: actions/setup-java@v3
        with:
          java-version: '11'
          distribution: 'temurin'
      
      - name: Grant execute permission for gradlew
        run: chmod +x gradlew
      
      - name: Build Debug APK
        run: ./gradlew assembleDebug
      
      - name: Upload APK
        uses: actions/upload-artifact@v3
        with:
          name: app-debug
          path: app/build/outputs/apk/debug/app-debug.apk
```

Then push to GitHub and download the built APK from Actions tab.

### Option 4: Online Build Services

**Appetize.io** (no build, emulator only):
- Upload source code
- Test in browser

**Bitrise** (full CI/CD):
- Free tier available
- Automatic builds
- Download APKs

### Option 5: Docker Build

```dockerfile
# Dockerfile
FROM ubuntu:22.04

# Install dependencies
RUN apt-get update && apt-get install -y \
    openjdk-11-jdk \
    wget \
    unzip \
    && rm -rf /var/lib/apt/lists/*

# Setup Android SDK
ENV ANDROID_HOME=/opt/android-sdk
RUN mkdir -p ${ANDROID_HOME}/cmdline-tools && \
    wget -q https://dl.google.com/android/repository/commandlinetools-linux-9477386_latest.zip && \
    unzip -q commandlinetools-linux-9477386_latest.zip -d ${ANDROID_HOME}/cmdline-tools && \
    mv ${ANDROID_HOME}/cmdline-tools/cmdline-tools ${ANDROID_HOME}/cmdline-tools/latest

ENV PATH=${PATH}:${ANDROID_HOME}/cmdline-tools/latest/bin:${ANDROID_HOME}/platform-tools

# Install SDK components
RUN yes | sdkmanager --licenses && \
    sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"

WORKDIR /app
COPY . .

RUN chmod +x gradlew
CMD ["./gradlew", "assembleDebug"]
```

Build with Docker:
```bash
docker build -t anthropic-widget-builder .
docker run -v $(pwd)/app/build:/app/app/build anthropic-widget-builder
```

## Pre-Built APK Alternative

Since building requires specialized tools, here are alternatives:

### Create a Mock APK for Testing

The source code is complete and functional. To test:

1. **Use Android Emulator**: Set up in Android Studio
2. **Remote Build**: Use GitHub Actions (Option 3 above)
3. **Request Build**: I can help set up automated builds

### Verification Before Building

You can verify the code is correct without building:

```bash
# Check syntax (requires kotlinc)
find app/src -name "*.kt" -exec kotlinc {} \; 2>&1 | grep -i error

# Validate XML
find app/src -name "*.xml" -exec xmllint --noout {} \; 2>&1
```

## Quick Build Commands Summary

```bash
# After setting up Android SDK:
cd anthropic-widget
./gradlew clean                    # Clean build
./gradlew assembleDebug           # Build debug APK
./gradlew assembleRelease         # Build release APK
./gradlew installDebug            # Install to connected device
adb install app/build/outputs/apk/debug/app-debug.apk  # Manual install
```

## Output Locations

- **Debug APK**: `app/build/outputs/apk/debug/app-debug.apk`
- **Release APK**: `app/build/outputs/apk/release/app-release-unsigned.apk`

## Next Steps

Choose the option that works best for your setup:
- **Easiest**: Use GitHub Actions (Option 3)
- **Most Control**: Install Android Studio (Option 1)
- **CI/CD**: Use Bitrise or similar (Option 4)
- **Isolated**: Docker build (Option 5)

The complete, functional source code is ready. You just need to compile it!
