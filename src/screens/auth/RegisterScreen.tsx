import { useEffect } from 'react';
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
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AppButton, AppIcon, AppInput, resolveTextStyle } from '../../components';
import {
  clearAuthError,
  registerSchema,
  registerUser,
  resetRegisterState,
  selectAuthError,
  selectLastRegisteredUser,
  selectRegisterStatus,
  type RegisterFormValues,
} from '../../features/auth';
import type { AuthStackScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  colors,
  layout,
  radius,
  screenTypography,
  spacing,
} from '../../theme';

/**
 * Rasa Register Screen — mapped to Figma `03 · Create account` (2:10).
 *
 * Uses React Hook Form + `registerSchema` (Zod) and dispatches `registerUser`
 * against DummyJSON `POST /users/add` (Option A: simulated registration; does
 * NOT create an authenticated session or store credentials).
 */
export function RegisterScreen({
  navigation,
}: AuthStackScreenProps<'Register'>) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const registerStatus = useAppSelector(selectRegisterStatus);
  const lastRegisteredUser = useAppSelector(selectLastRegisteredUser);
  const authError = useAppSelector(selectAuthError);

  const isLoading = registerStatus === 'loading';
  const isSuccess =
    registerStatus === 'succeeded' && lastRegisteredUser !== null;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onSubmit',
  });

  useEffect(() => {
    return () => {
      dispatch(resetRegisterState());
    };
  }, [dispatch]);

  const onSubmit = (values: RegisterFormValues) => {
    if (isLoading) {
      return;
    }
    void dispatch(
      registerUser({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        username: values.username.trim(),
        password: values.password,
      }),
    );
  };

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Welcome');
    }
  };

  const handleGoToLogin = () => {
    dispatch(resetRegisterState());
    navigation.navigate('Login');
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
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            testID="register-back-link"
            style={({ pressed }) => [
              styles.centeredLinkButton,
              pressed ? styles.linkPressed : undefined,
            ]}
          >
            <Text style={styles.linkText}>← Back</Text>
          </Pressable>

          <View style={styles.headingGroup}>
            <Text style={styles.title}>{'Your kitchen\nstarts here.'}</Text>
            <Text style={styles.subtitle}>
              A world of flavour, made personal.
            </Text>
          </View>

          {isSuccess ? (
            <View
              style={styles.successCard}
              accessibilityRole="alert"
              testID="register-success-card"
            >
              <View style={styles.successHeader}>
                <AppIcon
                  name="check"
                  size={layout.iconSize}
                  color={colors.green}
                />
                <Text style={styles.successTitle}>
                  Account preview created
                </Text>
              </View>
              <Text style={styles.successBody}>
                {`Simulated registration succeeded for ${lastRegisteredUser.firstName} ${lastRegisteredUser.lastName} (@${lastRegisteredUser.username}).`}
              </Text>
              <Text style={styles.successNote}>
                DummyJSON simulates registration and does not persist new
                accounts for login. Use valid DummyJSON demo credentials on the
                Log in screen to sign in.
              </Text>
              <AppButton
                label="Continue to log in"
                variant="primary"
                onPress={handleGoToLogin}
                testID="register-continue-login-button"
              />
            </View>
          ) : (
            <>
              {authError ? (
                <View
                  style={styles.errorBanner}
                  accessibilityRole="alert"
                  testID="register-api-error"
                >
                  <Text style={styles.errorBannerText}>{authError}</Text>
                </View>
              ) : null}

              <View style={styles.form}>
                <View style={styles.nameRow}>
                  <Controller
                    control={control}
                    name="firstName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <AppInput
                        label="First name"
                        placeholder="Maya"
                        value={value}
                        onChangeText={(text) => {
                          if (authError) {
                            dispatch(clearAuthError());
                          }
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        error={errors.firstName?.message}
                        autoCapitalize="words"
                        autoComplete="given-name"
                        textContentType="givenName"
                        returnKeyType="next"
                        editable={!isLoading}
                        containerStyle={styles.halfField}
                        testID="register-first-name-input"
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="lastName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <AppInput
                        label="Last name"
                        placeholder="Chen"
                        value={value}
                        onChangeText={(text) => {
                          if (authError) {
                            dispatch(clearAuthError());
                          }
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        error={errors.lastName?.message}
                        autoCapitalize="words"
                        autoComplete="family-name"
                        textContentType="familyName"
                        returnKeyType="next"
                        editable={!isLoading}
                        containerStyle={styles.halfField}
                        testID="register-last-name-input"
                      />
                    )}
                  />
                </View>

                <Controller
                  control={control}
                  name="username"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <AppInput
                      label="Username"
                      placeholder="mayachen"
                      value={value}
                      onChangeText={(text) => {
                        if (authError) {
                          dispatch(clearAuthError());
                        }
                        onChange(text);
                      }}
                      onBlur={onBlur}
                      error={errors.username?.message}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="username"
                      textContentType="username"
                      returnKeyType="next"
                      editable={!isLoading}
                      testID="register-username-input"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <AppInput
                      label="Email address"
                      placeholder="maya.chen@email.com"
                      value={value}
                      onChangeText={(text) => {
                        if (authError) {
                          dispatch(clearAuthError());
                        }
                        onChange(text);
                      }}
                      onBlur={onBlur}
                      error={errors.email?.message}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                      textContentType="emailAddress"
                      returnKeyType="next"
                      editable={!isLoading}
                      testID="register-email-input"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <AppInput
                      label="Password"
                      placeholder="••••••••••••"
                      value={value}
                      onChangeText={(text) => {
                        if (authError) {
                          dispatch(clearAuthError());
                        }
                        onChange(text);
                      }}
                      onBlur={onBlur}
                      helperText="At least 8 characters, with a number."
                      error={errors.password?.message}
                      secureTextEntry
                      showPasswordToggle
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="new-password"
                      textContentType="newPassword"
                      returnKeyType="next"
                      editable={!isLoading}
                      testID="register-password-input"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <AppInput
                      label="Confirm password"
                      placeholder="••••••••••••"
                      value={value}
                      onChangeText={(text) => {
                        if (authError) {
                          dispatch(clearAuthError());
                        }
                        onChange(text);
                      }}
                      onBlur={onBlur}
                      error={errors.confirmPassword?.message}
                      secureTextEntry
                      showPasswordToggle
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="newPassword"
                      returnKeyType="done"
                      onSubmitEditing={() => {
                        void handleSubmit(onSubmit)();
                      }}
                      editable={!isLoading}
                      testID="register-confirm-password-input"
                    />
                  )}
                />

                <AppButton
                  label="Create account"
                  variant="primary"
                  onPress={() => {
                    void handleSubmit(onSubmit)();
                  }}
                  loading={isLoading}
                  disabled={isLoading}
                  testID="register-submit-button"
                />

                <Text style={styles.legalText}>
                  By creating an account, you agree to Rasa’s Terms of use and
                  Privacy policy.
                </Text>
              </View>
            </>
          )}
        </ScrollView>

        <View
          style={[
            styles.bottomActions,
            { paddingBottom: Math.max(insets.bottom + spacing[12], 28) },
          ]}
        >
          <Pressable
            onPress={handleGoToLogin}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel="Already a member? Log in"
            testID="register-login-link"
            style={({ pressed }) => [
              styles.centeredLinkButton,
              pressed && !isLoading ? styles.linkPressed : undefined,
            ]}
          >
            <Text style={styles.linkText}>Already a member? Log in</Text>
          </Pressable>
        </View>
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
  form: {
    gap: spacing[16],
  },
  nameRow: {
    flexDirection: 'row',
    gap: spacing[12],
  },
  halfField: {
    flex: 1,
  },
  legalText: {
    ...resolveTextStyle(screenTypography.caption, colors.muted),
  },
  errorBanner: {
    backgroundColor: colors.secondaryButton,
    borderRadius: radius.sm,
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[14],
  },
  errorBannerText: {
    ...resolveTextStyle(screenTypography.caption, colors.action),
  },
  successCard: {
    backgroundColor: colors.soft,
    borderRadius: radius.md,
    padding: spacing[16],
    gap: spacing[12],
  },
  successHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  successTitle: {
    ...resolveTextStyle(screenTypography.featuredCardTitle, colors.green),
  },
  successBody: {
    ...resolveTextStyle(screenTypography.body, colors.ink),
  },
  successNote: {
    ...resolveTextStyle(screenTypography.caption, colors.green),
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
    paddingTop: spacing[8],
    paddingHorizontal: layout.screenHorizontalPadding,
    backgroundColor: colors.cream,
  },
});
