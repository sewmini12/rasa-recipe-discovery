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
import { AppButton, AppInput, resolveTextStyle } from '../../components';
import {
  clearAuthError,
  loginSchema,
  loginUser,
  selectAuthError,
  selectLoginStatus,
  type LoginFormValues,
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
 * Rasa Login Screen — mapped to Figma `02 · Log in` (2:6).
 *
 * Uses React Hook Form + `loginSchema` (Zod) and dispatches `loginUser` via Redux.
 * Successful authentication updates Redux + Expo SecureStore, causing `RootNavigator`
 * to automatically transition to the authenticated application.
 */
export function LoginScreen({
  navigation,
  route,
}: AuthStackScreenProps<'Login'>) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const loginStatus = useAppSelector(selectLoginStatus);
  const authError = useAppSelector(selectAuthError);

  const isLoading = loginStatus === 'loading';

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: route.params?.prefillUsername ?? '',
      password: '',
    },
    mode: 'onSubmit',
  });

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const onSubmit = (values: LoginFormValues) => {
    if (isLoading) {
      return;
    }
    void dispatch(
      loginUser({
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
            accessibilityLabel="Back to Welcome"
            testID="login-back-link"
            style={({ pressed }) => [
              styles.centeredLinkButton,
              pressed ? styles.linkPressed : undefined,
            ]}
          >
            <Text style={styles.linkText}>← Back</Text>
          </Pressable>

          <View style={styles.headingGroup}>
            <Text style={styles.title}>Welcome back.</Text>
            <Text style={styles.subtitle}>
              A little inspiration is waiting for you.
            </Text>
          </View>

          {authError ? (
            <View
              style={styles.errorBanner}
              accessibilityRole="alert"
              testID="login-api-error"
            >
              <Text style={styles.errorBannerText}>{authError}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="Username"
                  placeholder="Enter your username"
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
                  testID="login-username-input"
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
                  error={errors.password?.message}
                  secureTextEntry
                  showPasswordToggle
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    void handleSubmit(onSubmit)();
                  }}
                  editable={!isLoading}
                  testID="login-password-input"
                />
              )}
            />

            <Pressable
              onPress={() => navigation.navigate('ResetPassword')}
              disabled={isLoading}
              accessibilityRole="button"
              accessibilityLabel="Forgot password?"
              testID="login-forgot-password-link"
              style={({ pressed }) => [
                styles.centeredLinkButton,
                pressed && !isLoading ? styles.linkPressed : undefined,
              ]}
            >
              <Text style={styles.linkText}>Forgot password?</Text>
            </Pressable>

            <AppButton
              label="Log in"
              variant="primary"
              onPress={() => {
                void handleSubmit(onSubmit)();
              }}
              loading={isLoading}
              disabled={isLoading}
              testID="login-submit-button"
            />
          </View>
        </ScrollView>

        <View
          style={[
            styles.bottomActions,
            { paddingBottom: Math.max(insets.bottom + spacing[12], 28) },
          ]}
        >
          <Pressable
            onPress={() => navigation.navigate('Register')}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel="New to Rasa? Create an account"
            testID="login-register-link"
            style={({ pressed }) => [
              styles.centeredLinkButton,
              pressed && !isLoading ? styles.linkPressed : undefined,
            ]}
          >
            <Text style={styles.linkText}>New to Rasa? Create an account</Text>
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
  errorBanner: {
    backgroundColor: colors.secondaryButton,
    borderRadius: radius.sm,
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[14],
  },
  errorBannerText: {
    ...resolveTextStyle(screenTypography.caption, colors.action),
  },
  form: {
    gap: spacing[20],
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
