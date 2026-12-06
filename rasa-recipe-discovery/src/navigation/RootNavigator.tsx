import {
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { resolveTextStyle } from '../components';
import {
  selectIsAuthenticated,
  selectIsRestoringSession,
} from '../features/auth';
import { useAppSelector } from '../store/hooks';
import { colors, screenTypography, spacing } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { MainStackNavigator } from './stacks/MainStackNavigator';

const rasaNavigationTheme: NavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.action,
    background: colors.cream,
    card: colors.white,
    text: colors.ink,
    border: colors.line,
    notification: colors.action,
  },
};

function SessionRestoringSplash() {
  return (
    <View style={styles.splash}>
      <Text style={styles.wordmark}>rasa</Text>
      <ActivityIndicator size="small" color={colors.action} />
    </View>
  );
}

/**
 * Root navigation gate controlled purely by Redux authentication state:
 * - `isRestoring === true`  -> Splash/loading view
 * - `isAuthenticated === true` -> Protected `MainStackNavigator`
 * - `isAuthenticated === false` -> `AuthNavigator`
 */
export function RootNavigator() {
  const isRestoring = useAppSelector(selectIsRestoringSession);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (isRestoring) {
    return <SessionRestoringSplash />;
  }

  return (
    <NavigationContainer theme={rasaNavigationTheme}>
      {isAuthenticated ? <MainStackNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[16],
  },
  wordmark: {
    ...resolveTextStyle(screenTypography.wordmarkWelcome, colors.action),
  },
});
