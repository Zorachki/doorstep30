import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import RegistrationScreen from './src/screens/RegistrationScreen';
import MarketplaceScreen from './src/screens/MarketplaceScreen';
import CreateAdScreen from './src/screens/CreateAdScreen';
import ChatScreen from './src/screens/ChatScreen';
import CompanionsScreen from './src/screens/CompanionsScreen';
import CreateCompanionAdScreen from './src/screens/CreateCompanionAdScreen';
import AdDetailScreen from './src/screens/AdDetailScreen';

import { UserProvider, useUser } from './src/context/UserContext';
import { BLEServiceProvider } from './src/services/BLEService';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function MarketplaceStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="MarketplaceMain" 
        component={MarketplaceScreen}
        options={{ title: 'Маркетплейс' }}
      />
      <Stack.Screen 
        name="AdDetail" 
        component={AdDetailScreen}
        options={{ title: 'Детали объявления' }}
      />
      <Stack.Screen 
        name="Chat" 
        component={ChatScreen}
        options={{ title: 'Чат' }}
      />
    </Stack.Navigator>
  );
}

function CompanionsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="CompanionsMain" 
        component={CompanionsScreen}
        options={{ title: 'Поиск компании' }}
      />
      <Stack.Screen 
        name="CompanionAdDetail" 
        component={AdDetailScreen}
        options={{ title: 'Детали объявления' }}
      />
      <Stack.Screen 
        name="CompanionChat" 
        component={ChatScreen}
        options={{ title: 'Чат' }}
      />
      <Stack.Screen 
        name="CreateCompanionAd" 
        component={CreateCompanionAdScreen}
        options={{ title: 'Ищу компанию' }}
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Marketplace') {
            iconName = focused ? 'storefront' : 'storefront-outline';
          } else if (route.name === 'Companions') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'CreateAd') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Marketplace" component={MarketplaceStack} />
      <Tab.Screen name="Companions" component={CompanionsStack} />
      <Tab.Screen 
        name="CreateAd" 
        component={CreateAdScreen}
        options={{ title: 'Создать объявление' }}
      />
    </Tab.Navigator>
  );
}

function AppContent() {
  const { user, isLoading } = useUser();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <RegistrationScreen />;
  }

  return <MainTabs />;
}

export default function App() {
  return (
    <UserProvider>
      <BLEServiceProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <AppContent />
        </NavigationContainer>
      </BLEServiceProvider>
    </UserProvider>
  );
}
