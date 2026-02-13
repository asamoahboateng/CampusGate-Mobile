import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet } from 'react-native';
import { useOfflineStore } from '../store';
import {
  ScannerScreen,
  ManualEntryScreen,
  ConfirmTransitScreen,
  SuccessScreen,
  ActivityScreen,
  SettingsScreen,
} from '../screens';
import { ManagementNavigator } from './ManagementNavigator';
import { AccessCode, Guardian, Student, StudentStatus } from '../types';

export type ScannerStackParamList = {
  Scanner: undefined;
  ManualEntry: {
    transitType: 'drop_off' | 'pick_up';
  };
  ConfirmTransit: {
    accessCode: AccessCode;
    guardian: Guardian;
    student: Student;
    studentStatus: StudentStatus;
    transitType: 'drop_off' | 'pick_up';
  };
  Success: {
    transitType: 'drop_off' | 'pick_up';
    studentName: string;
  };
};

export type MainTabParamList = {
  ScannerStack: undefined;
  Activity: undefined;
  ManagementStack: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const ScannerStack = createNativeStackNavigator<ScannerStackParamList>();

const ScannerStackNavigator: React.FC = () => {
  return (
    <ScannerStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <ScannerStack.Screen name="Scanner" component={ScannerScreen} />
      <ScannerStack.Screen
        name="ManualEntry"
        component={ManualEntryScreen}
        options={{
          presentation: 'modal',
          headerShown: true,
          headerTitle: 'Manual Entry',
        }}
      />
      <ScannerStack.Screen
        name="ConfirmTransit"
        component={ConfirmTransitScreen}
        options={{
          headerShown: true,
          headerTitle: 'Confirm Transit',
        }}
      />
      <ScannerStack.Screen
        name="Success"
        component={SuccessScreen}
        options={{
          presentation: 'fullScreenModal',
        }}
      />
    </ScannerStack.Navigator>
  );
};

const TabIcon: React.FC<{ name: string; focused: boolean; badge?: number }> = ({
  name,
  focused,
  badge,
}) => {
  const getIconLabel = (iconName: string): string => {
    switch (iconName) {
      case 'Scan':
        return 'S';
      case 'Activity':
        return 'A';
      case 'Manage':
        return 'M';
      case 'Settings':
        return 'G';
      default:
        return '?';
    }
  };

  return (
    <View style={styles.iconContainer}>
      <View style={[styles.iconCircle, focused && styles.iconCircleFocused]}>
        <Text style={[styles.iconText, focused && styles.iconTextFocused]}>
          {getIconLabel(name)}
        </Text>
      </View>
      {badge !== undefined && badge > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 99 ? '99+' : String(badge)}</Text>
        </View>
      )}
    </View>
  );
};

export const MainNavigator: React.FC = () => {
  const { pendingTransits } = useOfflineStore();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          paddingBottom: 28,
          paddingTop: 12,
          height: 85,
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen
        name="ScannerStack"
        component={ScannerStackNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Scan',
          tabBarIcon: ({ focused }) => <TabIcon name="Scan" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Activity"
        component={ActivityScreen}
        options={{
          headerTitle: 'Activity',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Activity" focused={focused} badge={pendingTransits.length} />
          ),
        }}
      />
      <Tab.Screen
        name="ManagementStack"
        component={ManagementNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Manage',
          tabBarIcon: ({ focused }) => <TabIcon name="Manage" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerTitle: 'Settings',
          tabBarIcon: ({ focused }) => <TabIcon name="Settings" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleFocused: {
    backgroundColor: '#2563eb',
  },
  iconText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6b7280',
  },
  iconTextFocused: {
    color: '#ffffff',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
});
