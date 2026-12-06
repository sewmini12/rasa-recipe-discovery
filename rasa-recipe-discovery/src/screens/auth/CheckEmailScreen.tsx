import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AppButton, AppIcon, resolveTextStyle } from '../../components';
import type { AuthStackScreenProps } from '../../navigation/types';
import { colors, layout, screenTypography, spacing } from '../../theme';

/**
 * Rasa Check Email / Recovery Confirmation Screen — mapped to Figma
 * `05 · Check your email` (2:18).
 *
 * Clearly states that password recovery is a demonstration preview and that
 * no actual email was delivered.
 */
export function CheckEmailScreen({
  navigation,
  route,
}: AuthStackScreenProps<'CheckEmail'>) {
  const insets = useSafeAreaInsets();
  const { email } = route.params;

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('ResetPassword');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.root}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Back to Reset password"
            testID="check-email-back-link"
            style={({ pressed }) => [
              styles.centeredLinkButton,
              pressed ? styles.linkPressed : undefined,
            ]}
          >
            <Text style={styles.linkText}>← Back</Text>
          </Pressable>

          <View style={styles.confirmationMark}>
            <AppIcon
              name="check"
              size={layout.confirmationIconSize}
              color={colors.ink}
            />
          </View>

          <Text style={styles.title}>Recovery preview.</Text>

          <Text style={styles.primaryCopy}>
            {`Password recovery was demonstrated for\n${email}`}
          </Text>

          <Text style={styles.secondaryCopy}>
            No real email was delivered. When connected to a production auth
            backend, you would follow the reset link in your inbox and then
            return to Rasa to log in.
          </Text>

          <AppButton
            label="Back to log in"
            variant="primary"
            onPress={() => navigation.navigate('Login')}
            testID="check-email-login-button"
          />

          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Use a different email"
            testID="check-email-different-link"
            style={({ pressed }) => [
              styles.centeredLinkButton,
              pressed ? styles.linkPressed : undefined,
            ]}
          >
            <Text style={styles.linkText}>Use a different email</Text>
          </Pressable>
        </ScrollView>

        <View
          style={[
            styles.bottomActions,
            { paddingBottom: Math.max(insets.bottom + spacing[12], 28) },
          ]}
        >
          <Text style={styles.footerNote}>
            Demo flow only — no external email service is connected.
          </Text>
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
    paddingTop: spacing[12],
    paddingHorizontal: layout.screenHorizontalPadding,
    paddingBottom: spacing[24],
    gap: spacing[20],
  },
  confirmationMark: {
    paddingTop: spacing[48],
    paddingBottom: spacing[24],
    alignItems: 'flex-start',
  },
  title: {
    ...resolveTextStyle(screenTypography.authDisplay, colors.ink),
  },
  primaryCopy: {
    ...resolveTextStyle(screenTypography.bodyLead, colors.muted),
  },
  secondaryCopy: {
    ...resolveTextStyle(screenTypography.inputValue, colors.muted),
  },
  centeredLinkButton: {
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkPressed: {
    opacity: 0.7,
  },
  linkText: {
    ...resolveTextStyle(screenTypography.inlineLink, colors.action),
    textAlign: 'center',
  },
  bottomActions: {
    paddingTop: spacing[12],
    paddingHorizontal: layout.screenHorizontalPadding,
    backgroundColor: colors.cream,
  },
  footerNote: {
    ...resolveTextStyle(screenTypography.chipInactive, colors.muted),
    textAlign: 'center',
  },
});
