import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AppButton, AppIcon, resolveTextStyle } from '../../components';
import type { AuthStackScreenProps } from '../../navigation/types';
import { colors, layout, radius, screenTypography, spacing } from '../../theme';

const WELCOME_HERO_IMAGE_URI =
  'https://www.themealdb.com/images/media/meals/1548772327.jpg';

/**
 * Rasa Welcome Screen — mapped to Figma `01 · Welcome` (2:2).
 */
export function WelcomeScreen({
  navigation,
}: AuthStackScreenProps<'Welcome'>) {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.root}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <Text style={styles.wordmark}>rasa</Text>

          <Image
            source={{ uri: WELCOME_HERO_IMAGE_URI }}
            style={styles.heroImage}
            resizeMode="cover"
            accessibilityLabel="Editorial plated salmon dish"
            accessibilityIgnoresInvertColors
          />

          <Text style={styles.headline}>{'Good food.\nEveryday joy.'}</Text>

          <Text style={styles.subtitle}>
            {'Discover your next favourite meal.\nSave it. Make it. Make it yours.'}
          </Text>

          <View style={styles.offlinePromise}>
            <AppIcon
              name="download"
              size={layout.iconSize}
              color={colors.ink}
            />
            <Text style={styles.offlinePromiseText}>
              Your favourites, even without Wi-Fi.
            </Text>
          </View>
        </ScrollView>

        <View
          style={[
            styles.bottomActions,
            { paddingBottom: Math.max(insets.bottom + spacing[12], 28) },
          ]}
        >
          <AppButton
            label="Let’s get cooking"
            variant="primary"
            onPress={() => navigation.navigate('Register')}
            testID="welcome-register-button"
          />

          <Pressable
            onPress={() => navigation.navigate('Login')}
            accessibilityRole="button"
            accessibilityLabel="Already a member? Log in"
            testID="welcome-login-link"
            style={({ pressed }) => [
              styles.loginLinkButton,
              pressed ? styles.linkPressed : undefined,
            ]}
          >
            <Text style={styles.loginLinkText}>Already a member? Log in</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  root: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scroll: {
    flex: 1,
  },
  body: {
    paddingTop: spacing[16],
    paddingHorizontal: layout.screenHorizontalPadding,
    paddingBottom: spacing[24],
    gap: spacing[20],
  },
  wordmark: {
    ...resolveTextStyle(screenTypography.wordmarkWelcome, colors.action),
  },
  heroImage: {
    width: '100%',
    aspectRatio: 345 / 304,
    maxHeight: 304,
    borderRadius: radius.xxl,
    backgroundColor: colors.neutralChip,
  },
  headline: {
    ...resolveTextStyle(screenTypography.heroDisplay, colors.ink),
  },
  subtitle: {
    ...resolveTextStyle(screenTypography.bodyLead, colors.muted),
  },
  offlinePromise: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  offlinePromiseText: {
    flex: 1,
    ...resolveTextStyle(screenTypography.caption, colors.green),
  },
  bottomActions: {
    paddingTop: spacing[12],
    paddingHorizontal: layout.screenHorizontalPadding,
    gap: spacing[8],
    backgroundColor: colors.cream,
  },
  loginLinkButton: {
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkPressed: {
    opacity: 0.7,
  },
  loginLinkText: {
    ...resolveTextStyle(screenTypography.inlineLink, colors.action),
    textAlign: 'center',
  },
});
