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
import { createGuardian } from '../api';
import { Button, Input, Card } from '../components';

const RELATIONSHIPS = [
  'Mother',
  'Father',
  'Grandmother',
  'Grandfather',
  'Aunt',
  'Uncle',
  'Guardian',
  'Other',
];

export const CreateGuardianScreen: React.FC = () => {
  const navigation = useNavigation();

  const [isLoading, setIsLoading] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneSecondary, setPhoneSecondary] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [relationship, setRelationship] = useState('');
  const [notes, setNotes] = useState('');

  const handleCreate = async () => {
    if (!firstName.trim()) {
      Alert.alert('Error', 'Please enter first name');
      return;
    }
    if (!lastName.trim()) {
      Alert.alert('Error', 'Please enter last name');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      Alert.alert('Error', 'Please enter phone number or email');
      return;
    }

    setIsLoading(true);
    try {
      await createGuardian({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim() || undefined,
        phone_secondary: phoneSecondary.trim() || undefined,
        email: email.trim().toLowerCase() || undefined,
        address: address.trim() || undefined,
        relationship: relationship || undefined,
        notes: notes.trim() || undefined,
      });

      Alert.alert('Success', 'Guardian created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || error.message || 'Failed to create guardian'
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

          <Input
            label="Phone"
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter phone number"
            keyboardType="phone-pad"
          />
          <Text style={styles.hint}>Phone or email is required</Text>

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter email address"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Optional Information</Text>

          <Input
            label="Secondary Phone"
            value={phoneSecondary}
            onChangeText={setPhoneSecondary}
            placeholder="Enter secondary phone"
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Relationship</Text>
          <View style={styles.relationshipContainer}>
            {RELATIONSHIPS.map((r) => (
              <Button
                key={r}
                title={r}
                onPress={() => setRelationship(relationship === r ? '' : r)}
                variant={relationship === r ? 'primary' : 'outline'}
                size="small"
                style={styles.relationshipButton}
              />
            ))}
          </View>

          <Input
            label="Address"
            value={address}
            onChangeText={setAddress}
            placeholder="Enter home address"
            multiline
            numberOfLines={2}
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
            title="Create Guardian"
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
  hint: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: -8,
    marginBottom: 8,
  },
  relationshipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  relationshipButton: {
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
