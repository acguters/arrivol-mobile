# Arriv Mobile App

React Native mobile app for iOS and Android built with Expo.

## Features

- 📱 Native iOS and Android support
- 📍 Background GPS location tracking
- 🔔 Push notifications for event updates
- 🚗 Real-time ETA sharing
- 🗺️ Live map view of participants
- 💾 Offline-first architecture
- 🔐 JWT authentication

## Tech Stack

- **Expo SDK 54** - React Native framework
- **TypeScript** - Type-safe development
- **React Navigation** - Native navigation
- **@arriv/shared** - Shared code with web app
- **Expo Location** - Background GPS tracking
- **Expo Notifications** - Push notifications
- **AsyncStorage** - Token persistence

## Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac only) or Android Emulator
- Physical device for testing (recommended for GPS/notifications)

## Installation

```bash
# Install dependencies
npm install

# Build shared package
cd ../shared && npm run build && cd ../mobile
```

## Development

```bash
# Start Expo dev server
npm start

# Run on iOS simulator (Mac only)
npm run ios

# Run on Android emulator
npm run android

# Run in web browser (limited functionality)
npm run web
```

## Testing on Physical Device

1. Install **Expo Go** app on your phone
2. Scan QR code from terminal
3. App will hot-reload on code changes

## Project Structure

```
mobile/
├── src/
│   ├── contexts/
│   │   └── AuthContext.tsx       # Authentication state
│   ├── navigation/
│   │   └── AppNavigator.tsx      # Navigation setup
│   ├── screens/
│   │   ├── LoginScreen.tsx       # Login/register
│   │   └── HomeScreen.tsx        # Upcoming events
│   └── services/
│       ├── api.ts                # API client (uses @arriv/shared)
│       ├── location.ts           # Background GPS tracking
│       └── notifications.ts      # Push notifications
├── App.tsx                       # Root component
├── app.json                      # Expo configuration
└── package.json
```

## Features Implemented

### ✅ Authentication
- Email/Phone login
- JWT token storage with AsyncStorage
- Auto-login on app launch
- Logout functionality

### ✅ Navigation
- Native stack navigation
- Protected routes
- Deep linking support (scheme: `arriv://`)

### ✅ Location Services
- Foreground location access
- Background location tracking
- Configurable update intervals (30s / 100m)
- Foreground service notification on Android
- Permission handling for iOS and Android

### ✅ Push Notifications
- Expo push tokens
- Notification channels (Android)
- Permission requests
- Deep linking from notifications

### ✅ Home Screen
- Pull-to-refresh
- Upcoming events list
- Time formatting (relative time)
- Empty states

## Permissions

### iOS
- Location Always and When In Use
- Background Modes: location, remote-notification
- Push Notifications

### Android
- ACCESS_FINE_LOCATION
- ACCESS_BACKGROUND_LOCATION
- FOREGROUND_SERVICE
- FOREGROUND_SERVICE_LOCATION
- POST_NOTIFICATIONS

## Configuration

Edit `app.json` to configure:
- App name and slug
- Bundle identifiers
- Permissions
- API URL (in `extra.apiUrl`)

## Environment Variables

Create `.env` file (not tracked in git):
```bash
API_URL=http://your-backend-url.com
EXPO_PROJECT_ID=your-expo-project-id
```

## Building for Production

```bash
# Build for iOS (requires Mac + Apple Developer account)
eas build --platform ios

# Build for Android
eas build --platform android

# Submit to App Store / Play Store
eas submit
```

## Background Location Tracking

The app uses `expo-location` with `expo-task-manager` for background tracking:

1. Requests permission on first event participation
2. Starts foreground service (Android notification)
3. Updates location every 30 seconds or 100 meters
4. Sends ETA updates to backend
5. Stops tracking when user arrives or leaves event

**Battery optimization:**
- Balanced accuracy (not high precision)
- Smart interval adjustments
- Stops when stationary

## Push Notifications

Notifications are sent for:
- Event invitations
- Participant ETA updates
- Arrival notifications
- Event cancellations

**Setup:**
1. Get Expo push token on app launch
2. Register token with backend (`/api/users/:id/push-token`)
3. Backend sends to Expo push service
4. App receives and displays notification

## Shared Code with Web

The `@arriv/shared` package provides:
- TypeScript types
- API client (platform-agnostic)
- Validation schemas
- Business logic

**Changes to shared code:**
```bash
cd ../shared
npm run build
cd ../mobile
# Restart Metro bundler
```

## Test Credentials

```
Email: alice@example.com
Phone: +15555550001
```

## Troubleshooting

**Metro bundler cache issues:**
```bash
npx expo start --clear
```

**iOS simulator not connecting:**
```bash
npx expo run:ios
```

**Android build errors:**
```bash
cd android && ./gradlew clean && cd ..
npx expo run:android
```

**Location not working:**
- Test on physical device (simulators have limited GPS)
- Check permissions in device Settings
- Ensure location services are enabled

## Next Steps

- [ ] Event detail screen with live map
- [ ] Create event flow
- [ ] Invite participants (SMS/in-app)
- [ ] Real-time ETA updates via WebSocket
- [ ] Saved locations picker
- [ ] User profile settings
- [ ] Offline queue for location updates
- [ ] Battery optimization settings

## Support

For issues or questions:
- Check logs: `npx expo start` then press `j` for dev menu
- Clear cache and restart
- Test on physical device
- Check Expo documentation: https://docs.expo.dev
