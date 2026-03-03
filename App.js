import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

// Theme Context
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

// Screens
import SplashScreen from './src/screens/SplashScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import ControlScreen from './src/screens/ControlScreen';
import DataScreen from './src/screens/DataScreen';
import SettingsScreen from './src/screens/SettingsScreen';

import { theme } from './src/styles/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabNavigator() {
  const { isDark, colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBarBg || (isDark ? 'rgba(31, 41, 55, 0.95)' : 'rgba(45, 80, 22, 0.95)'),
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          height: 75,
          paddingBottom: 12,
          paddingTop: 12,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          borderTopWidth: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          elevation: 20,
        },
        tabBarActiveTintColor: colors.tabBarActive || '#FFFFFF',
        tabBarInactiveTintColor: colors.tabBarInactive || 'rgba(255, 255, 255, 0.55)',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.3,
        },
        tabBarIconStyle: {
          marginTop: 2,
        },
        tabBarIcon: ({ color, focused }) => {
          let iconName;
          let IconComponent = Ionicons;
          let size = focused ? 28 : 24;

          if (route.name === 'Hydroponic') {
            IconComponent = MaterialCommunityIcons;
            iconName = 'leaf';
            size = focused ? 30 : 26;
          } else if (route.name === 'Control') {
            IconComponent = MaterialCommunityIcons;
            iconName = 'remote';
            size = focused ? 30 : 26;
          } else if (route.name === 'Data') {
            iconName = focused ? 'analytics' : 'analytics-outline';
          } else if (route.name === 'Setup') {
            iconName = focused ? 'settings-sharp' : 'settings-outline';
          }

          return <IconComponent name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Hydroponic" component={HomeScreen} options={{ title: "Hydroponic" }} />
      <Tab.Screen name="Control" component={ControlScreen} options={{ title: "Control" }} />
      <Tab.Screen name="Data" component={DataScreen} options={{ title: "Data" }} />
      <Tab.Screen name="Setup" component={SettingsScreen} options={{ title: "Set Up" }} />
    </Tab.Navigator>
  );
}

function AppContent() {
  const { isDark, colors } = useTheme();

  return (
    <NavigationContainer>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Main" component={MainTabNavigator} />
        <Stack.Screen
          name="ViewData"
          component={DataScreen}
          options={{
            headerShown: true,
            title: 'View Data',
            headerStyle: {
              backgroundColor: colors.primary,
              shadowColor: 'transparent',
              elevation: 0
            },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' }
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
