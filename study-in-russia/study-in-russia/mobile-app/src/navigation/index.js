import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';
import { COLORS } from '../utils/theme';
import { useAuth } from '../context/AuthContext';

// Auth Screens
import SplashScreen       from '../screens/auth/SplashScreen';
import OnboardingScreen   from '../screens/auth/OnboardingScreen';
import LoginScreen        from '../screens/auth/LoginScreen';
import RegisterScreen     from '../screens/auth/RegisterScreen';

// Main Screens
import HomeScreen         from '../screens/main/HomeScreen';
import UniversitiesScreen from '../screens/main/UniversitiesScreen';
import UniversityDetail   from '../screens/main/UniversityDetailScreen';
import CitiesScreen       from '../screens/main/CitiesScreen';
import CityDetailScreen   from '../screens/main/CityDetailScreen';
import SearchScreen       from '../screens/main/SearchScreen';
import DocumentsScreen    from '../screens/main/DocumentsScreen';
import CurrencyScreen     from '../screens/main/CurrencyScreen';
import StudyInfoScreen    from '../screens/main/StudyInfoScreen';
import ChatScreen         from '../screens/main/ChatScreen';
import ApplyScreen        from '../screens/main/ApplyScreen';
import ApplicationsScreen from '../screens/main/ApplicationsScreen';
import ApplicationDetail  from '../screens/main/ApplicationDetailScreen';
import ProfileScreen      from '../screens/main/ProfileScreen';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

const HEADER_OPTS = {
  headerStyle: { backgroundColor: COLORS.white, elevation: 0, shadowOpacity: 0 },
  headerTitleStyle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  headerTintColor: COLORS.primary,
  headerBackTitleVisible: false,
};

// ─── Home Stack ───────────────────────────────────────────────────────────────
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="Home"           component={HomeScreen}         options={{ headerShown: false }} />
      <Stack.Screen name="Universities"   component={UniversitiesScreen} options={{ title: 'Universities' }} />
      <Stack.Screen name="UniversityDetail" component={UniversityDetail} options={{ title: '' }} />
      <Stack.Screen name="Cities"         component={CitiesScreen}       options={{ title: 'Cities' }} />
      <Stack.Screen name="CityDetail"     component={CityDetailScreen}   options={{ title: '' }} />
      <Stack.Screen name="Search"         component={SearchScreen}       options={{ title: 'Search Specialization' }} />
      <Stack.Screen name="StudyInfo"      component={StudyInfoScreen}    options={{ title: 'Study in Russia' }} />
      <Stack.Screen name="Documents"      component={DocumentsScreen}    options={{ title: 'Required Documents' }} />
      <Stack.Screen name="Currency"       component={CurrencyScreen}     options={{ title: 'Exchange Rates' }} />
      <Stack.Screen name="Apply"          component={ApplyScreen}        options={{ title: 'Apply Now' }} />
    </Stack.Navigator>
  );
}

// ─── Applications Stack ───────────────────────────────────────────────────────
function AppsStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="Applications"     component={ApplicationsScreen} options={{ title: 'My Applications' }} />
      <Stack.Screen name="ApplicationDetail" component={ApplicationDetail} options={{ title: 'Application' }} />
    </Stack.Navigator>
  );
}

// ─── Bottom Tabs ──────────────────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          backgroundColor: COLORS.white, borderTopColor: '#E2E8F0',
          paddingBottom: 6, paddingTop: 6, height: 62,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
        tabBarIcon: ({ color, size, focused }) => {
          const icons = {
            HomeTab:  focused ? 'home'          : 'home-outline',
            AppsTab:  focused ? 'document-text' : 'document-text-outline',
            ChatTab:  focused ? 'chatbubble'    : 'chatbubble-outline',
            ProfileTab: focused ? 'person'      : 'person-outline',
          };
          return <Ionicons name={icons[route.name] || 'apps'} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab"    component={HomeStack}    options={{ title: 'Home' }} />
      <Tab.Screen name="AppsTab"    component={AppsStack}    options={{ title: 'Applications' }} />
      <Tab.Screen name="ChatTab"    component={ChatScreen}   options={{ title: 'Chat', headerShown: false }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile', headerShown: false }} />
    </Tab.Navigator>
  );
}

// ─── Auth Stack ───────────────────────────────────────────────────────────────
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login"      component={LoginScreen} />
      <Stack.Screen name="Register"   component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// ─── Root Navigator ───────────────────────────────────────────────────────────
export default function RootNavigator() {
  const { user, loading } = useAuth();
  if (loading) return <SplashScreen />;
  return user ? <MainTabs /> : <AuthStack />;
}
