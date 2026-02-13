import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { createStudent } from '../api';
import { Button, Input, Card } from '../components';

const GRADES = [
  'Pre-K', 'Kindergarten',
  '1st Grade', '2nd Grade', '3rd Grade', '4th Grade', '5th Grade',
  '6th Grade', '7th Grade', '8th Grade',
  '9th Grade', '10th Grade', '11th Grade', '12th Grade',
];

export const CreateStudentScreen: React.FC = () => {
  const navigation = useNavigation();

  const [isLoading, setIsLoading] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [grade, setGrade] = useState('');
  const [classroom, setClassroom] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [notes, setNotes] = useState('');

  const handleCreate = async () => {
    if (!studentId.trim()) {
      Alert.alert('Error', 'Please enter a student ID');
      return;
    }
    if (!firstName.trim()) {
      Alert.alert('Error', 'Please enter first name');
      return;
    }
    if (!lastName.trim()) {
      Alert.alert('Error', 'Please enter last name');
      return;
    }
    if (!grade) {
      Alert.alert('Error', 'Please select a grade');
      return;
    }

    setIsLoading(true);
    try {
      await createStudent({
        student_id: studentId.trim(),
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        grade,
        classroom: classroom.trim() || undefined,
        date_of_birth: dateOfBirth.trim() || undefined,
        medical_notes: medicalNotes.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      Alert.alert('Success', 'Student created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || error.message || 'Failed to create student'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Required Information</Text>

          <Input
            label="Student ID"
            value={studentId}
            onChangeText={setStudentId}
            placeholder="Enter student ID"
            autoCapitalize="characters"
            autoCorrect={false}
          />

          <Input
            label="First Name"
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Enter first name"
            autoCapitalize="words"
          />

          <Input
            label="Last Name"
            value={lastName}
            onChangeText={setLastName}
            placeholder="Enter last name"
            autoCapitalize="words"
          />

          <Text style={styles.label}>Grade</Text>
          <View style={styles.gradeContainer}>
            {GRADES.map((g) => (
              <Button
                key={g}
                title={g.replace(' Grade', '')}
                onPress={() => setGrade(g)}
                variant={grade === g ? 'primary' : 'outline'}
                size="small"
                style={styles.gradeButton}
              />
            ))}
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Optional Information</Text>

          <Input
            label="Classroom"
            value={classroom}
            onChangeText={setClassroom}
            placeholder="e.g., Room 101"
          />

          <Input
            label="Date of Birth"
            value={dateOfBirth}
            onChangeText={setDateOfBirth}
            placeholder="YYYY-MM-DD"
            keyboardType="numbers-and-punctuation"
          />

          <Input
            label="Medical Notes"
            value={medicalNotes}
            onChangeText={setMedicalNotes}
            placeholder="Any allergies or medical conditions"
            multiline
            numberOfLines={3}
          />

          <Input
            label="Notes"
            value={notes}
            onChangeText={setNotes}
            placeholder="Additional notes"
            multiline
            numberOfLines={3}
          />
        </Card>

        <View style={styles.actions}>
          <Button
            title="Create Student"
            onPress={handleCreate}
            loading={isLoading}
            size="large"
            style={styles.submitButton}
          />

          <Button
            title="Cancel"
            onPress={() => navigation.goBack()}
            variant="outline"
            style={styles.cancelButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
    marginTop: 8,
  },
  gradeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  gradeButton: {
    marginBottom: 4,
  },
  actions: {
    marginTop: 8,
  },
  submitButton: {
    marginBottom: 12,
  },
  cancelButton: {},
});
