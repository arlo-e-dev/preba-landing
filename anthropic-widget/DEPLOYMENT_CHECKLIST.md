# Deployment Checklist

## Pre-Build

- [x] All source files created
- [x] All layouts and resources created
- [x] AndroidManifest configured
- [x] Gradle build files configured
- [x] Documentation written
- [ ] Code reviewed (Eddie should review)

## Build Process

### Option A: GitHub Actions

- [ ] Create GitHub repository
- [ ] Add .github/workflows/build.yml
- [ ] Push code to GitHub
- [ ] Wait for Actions build
- [ ] Download APK artifact
- [ ] Verify APK downloads correctly

### Option B: Local Build

- [ ] Install Android Studio
- [ ] Install Android SDK
- [ ] Open project in Android Studio
- [ ] Wait for Gradle sync
- [ ] Build → Build APK
- [ ] Locate APK in build/outputs/apk/
- [ ] Verify APK exists

### Option C: Command Line

- [ ] Install Java JDK 11+
- [ ] Install Android SDK
- [ ] Set ANDROID_HOME environment variable
- [ ] Run: `./gradlew assembleDebug`
- [ ] Verify APK in app/build/outputs/apk/debug/
- [ ] Test APK: `adb install app-debug.apk`

## Testing

### APK Verification

- [ ] APK file exists and is >1MB
- [ ] APK can be opened/extracted
- [ ] Signature is valid (if signed)
- [ ] No build errors in logs

### Installation Testing

- [ ] Enable "Unknown Sources" on Android device
- [ ] Transfer APK to device
- [ ] Install APK successfully
- [ ] App appears in app drawer
- [ ] No installation errors

### Widget Testing

- [ ] Open widget picker (long-press home screen)
- [ ] "Anthropic Widget" appears in list
- [ ] Widget can be dragged to home screen
- [ ] Widget shows "Not Configured" initially
- [ ] Widget is correctly sized (3x2 grid)

### Settings Testing

- [ ] Tap widget opens settings activity
- [ ] Settings UI displays correctly
- [ ] API key input field works
- [ ] Interval spinner shows 4 options
- [ ] Test Connection button clickable
- [ ] Save button clickable

### API Integration Testing

- [ ] Enter valid API key
- [ ] Tap "Test Connection"
- [ ] Shows "✓ Connected! Balance: $X.XX"
- [ ] Tap "Save"
- [ ] Widget updates within 10 seconds
- [ ] Balance displays correctly
- [ ] Usage displays correctly
- [ ] Token count displays correctly
- [ ] Percentage calculation correct

### Refresh Testing

- [ ] Tap 🔄 refresh button
- [ ] Status changes to "Refreshing..."
- [ ] Data updates after 2-5 seconds
- [ ] "Updated: Xm ago" timestamp updates
- [ ] No crashes or errors

### Background Update Testing

- [ ] Configure 15-minute interval
- [ ] Save settings
- [ ] Wait 15 minutes
- [ ] Widget automatically updates
- [ ] "Updated" timestamp changes
- [ ] Data is current

### Error Handling Testing

- [ ] Enter invalid API key
- [ ] Shows "Invalid API key" error
- [ ] Enable airplane mode
- [ ] Shows "Network error"
- [ ] Invalid API response handled gracefully
- [ ] Rate limiting shows appropriate message

### Theme Testing

- [ ] Widget displays in light mode
- [ ] Switch device to dark mode
- [ ] Widget updates to dark theme
- [ ] Text is readable in both modes
- [ ] Colors adapt correctly

### Battery Testing

- [ ] Widget doesn't drain battery excessively
- [ ] Check battery stats after 24 hours
- [ ] Widget listed in battery usage
- [ ] Usage should be <1% over 24 hours
- [ ] No wakelocks or constant CPU usage

### Edge Cases

- [ ] Uninstall and reinstall app
- [ ] Data cleared properly
- [ ] Add multiple widgets
- [ ] All widgets update independently
- [ ] Remove one widget
- [ ] Other widgets continue working
- [ ] Device restart
- [ ] Widget persists and updates

## Security Audit

- [ ] No API key in logs
- [ ] No sensitive data in SharedPreferences (in plain text)
- [ ] All network calls use HTTPS
- [ ] Permissions are minimal
- [ ] No unnecessary data collection
- [ ] Uninstall removes all data

## Performance

- [ ] Widget updates quickly (<5 seconds)
- [ ] UI is responsive
- [ ] No ANR (App Not Responding) errors
- [ ] No memory leaks
- [ ] Background worker doesn't run excessively
- [ ] Network calls timeout appropriately

## User Experience

- [ ] UI is intuitive
- [ ] Error messages are helpful
- [ ] Settings are easy to find
- [ ] Widget displays clearly
- [ ] Refresh is discoverable
- [ ] Configuration is straightforward

## Documentation

- [ ] README.md is complete
- [ ] INSTALL.md is accurate
- [ ] BUILD_INSTRUCTIONS.md has all options
- [ ] QUICKSTART.md is helpful
- [ ] Troubleshooting sections comprehensive
- [ ] All links work

## Final Checks

- [ ] APK signed (if releasing publicly)
- [ ] Version number correct (1.0)
- [ ] App name correct in launcher
- [ ] Icon displays correctly
- [ ] No debug code left in
- [ ] No TODO comments
- [ ] License file included

## Distribution

- [ ] APK uploaded to secure location
- [ ] Installation instructions sent to Eddie
- [ ] API key setup guide provided
- [ ] Support contact shared
- [ ] Feedback channel established

## Post-Deployment

- [ ] Monitor for crash reports
- [ ] Collect user feedback
- [ ] Track API usage patterns
- [ ] Plan for updates/improvements
- [ ] Document any issues found

---

## Issue Reporting Template

If issues are found during testing:

```
**Issue**: Brief description

**Steps to Reproduce**:
1. Step one
2. Step two
3. Step three

**Expected**: What should happen
**Actual**: What actually happens

**Device**: [e.g., Pixel 7, Android 14]
**App Version**: 1.0
**API Key**: [Valid/Invalid/None]

**Logs**: [Paste relevant logs if available]
```

---

## Success Criteria

✅ APK builds without errors  
✅ Installs on Android 8.0+ devices  
✅ Widget displays correctly  
✅ API integration works  
✅ Background updates function  
✅ No crashes or major bugs  
✅ Battery usage acceptable  
✅ Security requirements met  
✅ Documentation complete  

---

**Ready to deploy when all critical items are checked!**
