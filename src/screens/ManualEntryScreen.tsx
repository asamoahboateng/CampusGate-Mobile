import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { verifyCode } from '../api';
import { Button, Input, Card } from '../components';
import { ScannerStackParamList } from '../navigation/MainNavigator';

type ManualEntryRouteProp = RouteProp<ScannerStackParamList, 'ManualEntry'>;

export const ManualEntryScreen: React.FC = () => {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<ScannerStackParamList>>();
  const route = useRoute<ManualEntryRouteProp>();
  const { transitType } = route.params;

  const handleSubmit = async () => {
    if (!code.trim()) {
      Alert.alert('Error', 'Please enter an access code');
      return;
    }

    setIsLoading(true);

    try {
      const result = await verifyCode(code.trim().toUpperCase());

      if (result.success && result.data) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigation.replace('ConfirmTransit', {
          accessCode: result.data.access_code,
          guardian: result.data.guardian,
          student: result.data.student,
          studentStatus: result.data.student_status,
          transitType,
        });
      } else {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Invalid Code', result.message || 'The entered code is not valid.');
      }
    } catch (error: any) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to verify code. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const isDropOff = transitType === 'drop_off';

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <View style={[styles.modeBadge, isDropOff ? styles.dropOffBadge : styles.pickUpBadge]}>
          <Text style={styles.modeBadgeText}>
            {isDropOff ? 'Drop Off' : 'Pick Up'}
          </Text>
        </View>

        <Text style={styles.title}>Enter Access Code</Text>
        <Text style={styles.subtitle}>Enter the code printed below the QR code</Text>

        <Input
          value={code}
          onChangeText={(text) => setCode(text.toUpperCase())}
          placeholder="CGT-XXXXXXXX"
          autoCapitalize="characters"
          autoCorrect={false}
          style={styles.input}
        />

        <Button
          title="Verify Code"
          onPress={handleSubmit}
          loading={isLoading}
          disabled={!code.trim()}
          size="large"
          variant={isDropOff ? 'success' : 'primary'}
        />

        <Button
          title="Back to Scanner"
          onPress={() => navigation.goBack()}
          variant="outline"
          style={styles.backButton}
        />
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 24,
    justifyContent: 'center',
  },
  card: {
    padding: 24,
  },
  modeBadge: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  dropOffBadge: {
    backgroundColor: '#dcfce7',
  },
  pickUpBadge: {
    backgroundColor: '#dbeafe',
  },
  modeBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    fontSize: 20,
    textAlign: 'center',
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  backButton: {
    marginTop: 16,
  },
});
