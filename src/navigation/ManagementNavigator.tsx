import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  StudentsScreen,
  CreateStudentScreen,
  GuardiansScreen,
  CreateGuardianScreen,
  AccessCodesScreen,
  GenerateCodeScreen,
  QRCodeScreen,
} from '../screens';
import { Card } from '../components';
import { AccessCodeData } from '../types';

export type ManagementStackParamList = {
  ManagementHome: undefined;
  Students: undefined;
  CreateStudent: undefined;
  Guardians: undefined;
  CreateGuardian: undefined;
  AccessCodes: undefined;
  GenerateCode: undefined;
  QRCode: { accessCode: AccessCodeData };
};

const Stack = createNativeStackNavigator<ManagementStackParamList>();

const ManagementHomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ManagementStackParamList>>();

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.navigate('Students')}>
        <Card style={styles.card}>
          <Text style={styles.cardIcon}>👨‍🎓</Text>
          <Text style={styles.cardTitle}>Students</Text>
          <Text style={styles.cardDescription}>
            Add, view, and manage students
          </Text>
        </Card>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Guardians')}>
        <Card style={styles.card}>
          <Text style={styles.cardIcon}>👨‍👩‍👧</Text>
          <Text style={styles.cardTitle}>Guardians</Text>
          <Text style={styles.cardDescription}>
            Add, view, and manage guardians
          </Text>
        </Card>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('AccessCodes')}>
        <Card style={styles.card}>
          <Text style={styles.cardIcon}>📱</Text>
          <Text style={styles.cardTitle}>QR Codes</Text>
          <Text style={styles.cardDescription}>
            View, generate, and print access codes
          </Text>
        </Card>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 16,
  },
  card: {
    padding: 24,
    marginBottom: 16,
    alignItems: 'center',
  },
  cardIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
});

export const ManagementNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ManagementHome"
        component={ManagementHomeScreen}
        options={{ headerTitle: 'Manage' }}
      />
      <Stack.Screen
        name="Students"
        component={StudentsScreen}
        options={{ headerTitle: 'Students' }}
      />
      <Stack.Screen
        name="CreateStudent"
        component={CreateStudentScreen}
        options={{ headerTitle: 'Add Student' }}
      />
      <Stack.Screen
        name="Guardians"
        component={GuardiansScreen}
        options={{ headerTitle: 'Guardians' }}
      />
      <Stack.Screen
        name="CreateGuardian"
        component={CreateGuardianScreen}
        options={{ headerTitle: 'Add Guardian' }}
      />
      <Stack.Screen
        name="AccessCodes"
        component={AccessCodesScreen}
        options={{ headerTitle: 'QR Codes' }}
      />
      <Stack.Screen
        name="GenerateCode"
        component={GenerateCodeScreen}
        options={{ headerTitle: 'Generate Code' }}
      />
      <Stack.Screen
        name="QRCode"
        component={QRCodeScreen}
        options={{ headerTitle: 'QR Code' }}
      />
    </Stack.Navigator>
  );
};
