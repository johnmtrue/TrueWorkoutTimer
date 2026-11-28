import { Alert, BackHandler, Platform } from 'react-native';
import { APP_NAME } from '@/constants/app';

export function exitApp() {
  if (Platform.OS === 'android') {
    BackHandler.exitApp();
    return;
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.close();
    // Browsers block window.close() unless this tab was opened by script.
    window.location.replace('about:blank');
    return;
  }

  Alert.alert(
    'Exit',
    `Swipe away ${APP_NAME} from the app switcher to close it on this device.`
  );
}
