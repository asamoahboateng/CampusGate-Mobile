import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { recordTransit } from '../api';
import { useLocation } from '../hooks';
import { useOfflineStore } from '../store';
import { getDeviceId } from '../utils';
import { Button, Card, Avatar } from '../components';
import { Guardian, Student, StudentStatus, AccessCode } from '../types';

type RootStackParamList = {
  Scanner: undefined;
  ConfirmTransit: {
    accessCode: AccessCode;
    guardian: Guardian;
    student: Student;
    studentStatus: StudentStatus;
  };
  Success: {
    transitType: 'drop_off' | 'pick_up';
    studentName: string;
  };
};

type ConfirmTransitRouteProp = RouteProp<RootStackParamList, 'ConfirmTransit'>;

export const ConfirmTransitScreen: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<ConfirmTransitRouteProp>();
  const { getCurrentLocation } = useLocation();
  const { addPending } = useOfflineStore();

  const { accessCode, guardian, student, studentStatus } = route.params;

  const handleTransit = async (transitType: 'drop_off' | 'pick_up') => {
    setIsLoading(true);

    try {
      const location = await getCurrentLocation();
      const deviceId = await getDeviceId();

      const requestData = {
        student_id: student.id,
        guardian_id: guardian.id,
        access_code: accessCode.code,
        transit_type: transitType,
        verification_method: 'qr_code' as const,
        device_id: deviceId,
        latitude: location?.latitude,
        longitude: location?.longitude,
      };

      try {
        await recordTransit(requestData);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (error) {
        // Store for offline sync
        await addPending(requestData, student.full_name, guardian.full_name);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
          'Saved Offline',
          'Transit recorded locally and will sync when connection is restored.'
        );
      }

      navigation.replace('Success', {
        transitType,
        studentName: student.full_name,
      });
    } catch (error: any) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Failed to record transit. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Guardian</Text>
          <View style={styles.personRow}>
            <Avatar imageUrl={guardian.photo_url} name={guardian.full_name} size={60} />
            <View style={styles.personInfo}>
              <Text style={styles.personName}>{guardian.full_name}</Text>
              {guardian.phone && <Text style={styles.personDetail}>{guardian.phone}</Text>}
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Student</Text>
          <View style={styles.personRow}>
            <Avatar imageUrl={student.photo_url} name={student.full_name} size={60} />
            <View style={styles.personInfo}>
              <Text style={styles.personName}>{student.full_name}</Text>
              <Text style={styles.personDetail}>
                {student.grade}
                {student.classroom ? ` - ${student.classroom}` : ''}
              </Text>
              <Text style={styles.personDetail}>ID: {student.student_id}</Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.statusSection}>
          <Text style={styles.statusLabel}>Current Status</Text>
          <View
            style={[
              styles.statusBadge,
              studentStatus.is_at_school ? styles.atSchoolBadge : styles.notAtSchoolBadge,
            ]}
          >
            <Text style={styles.statusText}>
              {studentStatus.is_at_school ? 'At School' : 'Not at School'}
            </Text>
          </View>
        </View>
      </Card>

      <View style={styles.actions}>
        <Button
          title="Drop Off"
          onPress={() => handleTransit('drop_off')}
          variant="success"
          size="large"
          loading={isLoading}
          disabled={studentStatus.is_at_school}
          style={styles.actionButton}
        />

        <Button
          title="Pick Up"
          onPress={() => handleTransit('pick_up')}
          variant="primary"
          size="large"
          loading={isLoading}
          disabled={!studentStatus.is_at_school}
          style={styles.actionButton}
        />
      </View>

      <Button
        title="Cancel"
        onPress={() => navigation.goBack()}
        variant="outline"
        style={styles.cancelButton}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    padding: 24,
  },
  card: {
    padding: 20,
  },
  section: {
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  personInfo: {
    marginLeft: 16,
    flex: 1,
  },
  personName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  personDetail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 16,
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  atSchoolBadge: {
    backgroundColor: '#dcfce7',
  },
  notAtSchoolBadge: {
    backgroundColor: '#fef3c7',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  actions: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  cancelButton: {
    marginTop: 16,
  },
});
