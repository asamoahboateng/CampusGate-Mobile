import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getGuardians, getStudents, generateAccessCode } from '../api';
import { Guardian, Student, AccessCodeData } from '../types';
import { Button, Card } from '../components';

type ManagementStackParamList = {
  GenerateCode: undefined;
  QRCode: { accessCode: AccessCodeData };
};

export const GenerateCodeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ManagementStackParamList>>();

  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedGuardian, setSelectedGuardian] = useState<Guardian | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [guardiansData, studentsData] = await Promise.all([
        getGuardians(),
        getStudents(),
      ]);
      setGuardians(guardiansData.filter((g) => g.is_active !== false));
      setStudents(studentsData.filter((s) => s.is_active !== false));
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setIsLoadingData(false);
    }
  };

  // Filter students based on selected guardian (if guardian has linked students)
  const availableStudents = selectedGuardian?.students
    ? students.filter((s) =>
        selectedGuardian.students?.some((gs) => gs.id === s.id)
      )
    : students;

  const handleGenerate = async () => {
    if (!selectedGuardian) {
      Alert.alert('Error', 'Please select a guardian');
      return;
    }
    if (!selectedStudent) {
      Alert.alert('Error', 'Please select a student');
      return;
    }

    setIsLoading(true);
    try {
      const code = await generateAccessCode({
        guardian_id: selectedGuardian.id,
        student_id: selectedStudent.id,
      });

      Alert.alert('Success', 'Access code generated', [
        {
          text: 'View QR Code',
          onPress: () => navigation.replace('QRCode', { accessCode: code }),
        },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || error.message || 'Failed to generate code'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingData) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Select Guardian</Text>
        <View style={styles.optionsGrid}>
          {guardians.map((guardian) => (
            <TouchableOpacity
              key={guardian.id}
              style={[
                styles.option,
                selectedGuardian?.id === guardian.id && styles.optionSelected,
              ]}
              onPress={() => {
                setSelectedGuardian(guardian);
                setSelectedStudent(null);
              }}
            >
              <Text
                style={[
                  styles.optionText,
                  selectedGuardian?.id === guardian.id && styles.optionTextSelected,
                ]}
              >
                {guardian.full_name}
              </Text>
              {guardian.phone && (
                <Text style={styles.optionSubtext}>{guardian.phone}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
        {guardians.length === 0 && (
          <Text style={styles.emptyText}>No guardians available</Text>
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Select Student</Text>
        {selectedGuardian ? (
          <View style={styles.optionsGrid}>
            {availableStudents.map((student) => (
              <TouchableOpacity
                key={student.id}
                style={[
                  styles.option,
                  selectedStudent?.id === student.id && styles.optionSelected,
                ]}
                onPress={() => setSelectedStudent(student)}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedStudent?.id === student.id && styles.optionTextSelected,
                  ]}
                >
                  {student.full_name}
                </Text>
                <Text style={styles.optionSubtext}>
                  {student.grade} - {student.student_id}
                </Text>
              </TouchableOpacity>
            ))}
            {availableStudents.length === 0 && (
              <Text style={styles.emptyText}>
                No students linked to this guardian
              </Text>
            )}
          </View>
        ) : (
          <Text style={styles.hint}>Select a guardian first</Text>
        )}
      </Card>

      <View style={styles.actions}>
        <Button
          title="Generate Access Code"
          onPress={handleGenerate}
          loading={isLoading}
          disabled={!selectedGuardian || !selectedStudent}
          size="large"
          style={styles.generateButton}
        />

        <Button
          title="Cancel"
          onPress={() => navigation.goBack()}
          variant="outline"
          style={styles.cancelButton}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  card: {
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  optionsGrid: {
    gap: 8,
  },
  option: {
    padding: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  optionSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  optionTextSelected: {
    color: '#2563eb',
  },
  optionSubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  hint: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    paddingVertical: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    paddingVertical: 8,
  },
  actions: {
    marginTop: 8,
  },
  generateButton: {
    marginBottom: 12,
  },
  cancelButton: {},
});
