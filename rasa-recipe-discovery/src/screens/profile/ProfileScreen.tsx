import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppButton,
  OfflineBanner,
  resolveTextStyle,
} from '../../components';
import { logoutUser, selectCurrentUser } from '../../features/auth';
import { selectIsOnline } from '../../features/connectivity';
import { selectFavouritesCount } from '../../features/favourites';
import {
  selectCachedDetailsCount,
  selectLastSyncedAt,
} from '../../features/recipes';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  colors,
  layout,
  radius,
  screenTypography,
  shadows,
  spacing,
} from '../../theme';

/**
 * Rasa Profile Screen — mapped to Figma `21 · Profile & downloads` (2:82).
 *
 * Displays real authenticated user details from Redux, real offline storage
 * counts (favourites & cached recipes), and triggers `logoutUser` (clearing
 * Expo SecureStore tokens while preserving saved favourites and recipe cache).
 */
export function ProfileScreen({ navigation }: MainTabScreenProps<'Profile'>) {
  const dispatch = useAppDispatch();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const user = useAppSelector(selectCurrentUser);
  const isOnline = useAppSelector(selectIsOnline);
  const favouritesCount = useAppSelector(selectFavouritesCount);
  const cachedCount = useAppSelector(selectCachedDetailsCount);
  const lastSyncedAt = useAppSelector(selectLastSyncedAt);

  const firstName = user?.firstName?.trim() || user?.username || 'Chef';
  const fullName = user
    ? [user.firstName, user.lastName]
        .map((part) => part.trim())
        .filter((part) => part.length > 0)
        .join(' ') || user.username
    : 'Signed-in user';

  const syncStatusLabel = !isOnline
    ? 'Offline · Using recipes stored on this device'
    : lastSyncedAt
      ? `Online · Last synced ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : 'Online · Ready to sync';

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    try {
      await dispatch(logoutUser()).unwrap();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headingGroup}>
          <Text style={styles.pageTitle}>Your kitchen.</Text>
          <Text style={styles.subtitle}>
            {`Good to have you here, ${firstName}.`}
          </Text>
        </View>

        {!isOnline ? (
          <OfflineBanner variant="offline" testID="profile-offline-banner" />
        ) : null}

        <View style={styles.accountCard} testID="profile-account-card">
          <Text style={styles.accountName}>{fullName}</Text>
          {user?.email ? (
            <Text style={styles.accountEmail}>{user.email}</Text>
          ) : null}
          {user?.username ? (
            <Text style={styles.accountHandle}>{`@${user.username}`}</Text>
          ) : null}
        </View>

        <Text style={styles.sectionEyebrow}>COOKING WITHOUT CONNECTION</Text>

        <View style={styles.offlineCard} testID="profile-offline-storage-card">
          <Text style={styles.offlineCardTitle}>
            Your kitchen travels with you.
          </Text>
          <Text style={styles.offlineCardStats}>
            {`${favouritesCount} ${favouritesCount === 1 ? 'favourite' : 'favourites'} · ${cachedCount} cached ${cachedCount === 1 ? 'recipe' : 'recipes'}\nAvailable on this device`}
          </Text>
          <Text style={styles.offlineCardMeta}>{syncStatusLabel}</Text>
        </View>

        <AppButton
          label="Open Saved Favourites"
          variant="secondary"
          onPress={() => navigation.navigate('Saved')}
          testID="profile-open-saved-button"
        />

        <Text style={styles.offlineExplanation}>
          Loaded recipes and favourites stay accessible without internet. New
          recipes, search and account actions need a connection.
        </Text>

        <AppButton
          label="Log out"
          variant="secondary"
          onPress={() => {
            void handleLogout();
          }}
          loading={isLoggingOut}
          disabled={isLoggingOut}
          testID="profile-logout-button"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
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
  headingGroup: {
    gap: spacing[8],
  },
  pageTitle: {
    ...resolveTextStyle(screenTypography.pageTitle, colors.ink),
  },
  subtitle: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
  accountCard: {
    width: '100%',
    borderRadius: radius.xl,
    backgroundColor: colors.white,
    padding: spacing[20],
    gap: spacing[8],
    ...shadows.none,
  },
  accountName: {
    ...resolveTextStyle(screenTypography.profileName, colors.ink),
  },
  accountEmail: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
  accountHandle: {
    ...resolveTextStyle(screenTypography.caption, colors.muted),
  },
  sectionEyebrow: {
    ...resolveTextStyle(screenTypography.tabLabelActive, colors.action),
  },
  offlineCard: {
    width: '100%',
    borderRadius: radius.cuisineCard,
    backgroundColor: colors.soft,
    padding: spacing[16],
    gap: spacing[10],
    ...shadows.none,
  },
  offlineCardTitle: {
    ...resolveTextStyle(screenTypography.profileCardTitle, colors.green),
  },
  offlineCardStats: {
    ...resolveTextStyle(screenTypography.chipInactive, colors.green),
  },
  offlineCardMeta: {
    ...resolveTextStyle(screenTypography.tabLabelInactive, colors.green),
  },
  offlineExplanation: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
});
