import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTabBar, type AppTabKey } from '../components';
import { DiscoverScreen } from '../screens/discover';
import { ExploreScreen } from '../screens/explore';
import { ProfileScreen } from '../screens/profile';
import { SavedScreen } from '../screens/saved';
import { colors } from '../theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const ROUTE_TO_TAB_KEY: Record<keyof MainTabParamList, AppTabKey> = {
  Discover: 'discover',
  Explore: 'explore',
  Saved: 'saved',
  Profile: 'profile',
};

const TAB_KEY_TO_ROUTE: Record<AppTabKey, keyof MainTabParamList> = {
  discover: 'Discover',
  explore: 'Explore',
  saved: 'Saved',
  profile: 'Profile',
};

function RasaBottomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const currentRoute = state.routes[state.index];
  const routeName = currentRoute?.name as keyof MainTabParamList | undefined;
  const activeTab: AppTabKey = routeName
    ? ROUTE_TO_TAB_KEY[routeName]
    : 'discover';

  const handleSelectTab = (tabKey: AppTabKey) => {
    const targetRouteName = TAB_KEY_TO_ROUTE[tabKey];
    const targetRoute = state.routes.find((r) => r.name === targetRouteName);
    if (!targetRoute) {
      return;
    }

    const event = navigation.emit({
      type: 'tabPress',
      target: targetRoute.key,
      canPreventDefault: true,
    });

    if (activeTab !== tabKey && !event.defaultPrevented) {
      navigation.navigate(targetRouteName);
    }
  };

  return (
    <AppTabBar
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      bottomInset={insets.bottom}
    />
  );
}

/**
 * Authenticated bottom tab navigator preserving all 4 Figma tabs
 * (`Discover`, `Explore`, `Saved`, `Profile`) via `AppTabBar`.
 */
export function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Discover"
      tabBar={(props) => <RasaBottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.cream },
      }}
    >
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Saved" component={SavedScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
