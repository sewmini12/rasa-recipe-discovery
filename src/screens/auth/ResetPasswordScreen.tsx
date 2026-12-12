import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, AppInput, resolveTextStyle } from '../../components';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../../features/auth';
import type { AuthStackScreenProps } from '../../navigation/types';
import { colors, layout, screenTypography, spacing } from '../../theme';

/**
 * Rasa Reset Password Screen — mapped to Figma `04 · Reset password` (2:14).
 *
 * Honest demonstration flow: DummyJSON does not provide a password-reset email
 * endpoint, so this screen validates the email format via `resetPasswordSchema`
 * and transitions to `CheckEmail` without claiming a real email was sent.
 */
export function ResetPasswordScreen({
  navigation,
}: AuthStackScreenProps<'ResetPassword'>) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: '' },
    mode: 'onSubmit',
  });

  const onSubmit = (values: ResetPasswordFormValues) => {
    navigation.navigate('CheckEmail', { email: values.email.trim() });
  };

  const handleBackToLogin = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Login');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={handleBackToLogin}
            accessibilityRole="button"
            accessibilityLabel="Back to log in"
            testID="reset-back-login-link"
            style={({ pressed }) => [
              styles.centeredLinkButton,
              pressed ? styles.linkPressed : undefined,
            ]}
          >
            <Text style={styles.linkText}>← Back to log in</Text>
          </Pressable>

          <View style={styles.headingGroup}>
            <Text style={styles.title}>A fresh start.</Text>
            <Text style={styles.subtitle}>
              Enter your email address to preview the password recovery flow.
            </Text>
          </View>

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                label="Email address"
                placeholder="maya.chen@email.com"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="done"
                onSubmitEditing={() => {
                  void handleSubmit(onSubmit)();
                }}
                testID="reset-email-input"
              />
            )}
          />

          <AppButton
            label="Preview recovery"
            variant="primary"
            onPress={() => {
              void handleSubmit(onSubmit)();
            }}
            testID="reset-submit-button"
          />

          <Text style={styles.demoNote}>
            Demonstration flow: DummyJSON does not provide a password-reset
            email service, so no email will be delivered.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  keyboardContainer: {
    flex: 1,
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
  headingGroup: {
    gap: spacing[12],
  },
  title: {
    ...resolveTextStyle(screenTypography.authDisplay, colors.ink),
  },
  subtitle: {
    ...resolveTextStyle(screenTypography.bodyLead, colors.muted),
  },
  demoNote: {
    ...resolveTextStyle(screenTypography.chipInactive, colors.muted),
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
});
