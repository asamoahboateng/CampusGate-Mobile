import 'dotenv/config';
import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: process.env.APP_NAME || 'CampusGate',
  slug: 'campusgate',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.campusgate.app',
    infoPlist: {
      NSCameraUsageDescription:
        'This app uses the camera to scan QR codes for student drop-off and pick-up verification.',
      NSLocationWhenInUseUsageDescription:
        'This app uses your location to record where student transit events occur.',
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#ffffff',
    },
    package: 'com.campusgate.app',
    permissions: ['android.permission.CAMERA', 'android.permission.ACCESS_FINE_LOCATION'],
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    [
      'expo-camera',
      {
        cameraPermission: 'Allow CampusGate to access your camera to scan QR codes.',
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Allow CampusGate to use your location to record transit events.',
      },
    ],
  ],
  extra: {
    apiUrl: process.env.API_URL || 'http://localhost:8000',
    appEnv: process.env.APP_ENV || 'development',
  },
});
