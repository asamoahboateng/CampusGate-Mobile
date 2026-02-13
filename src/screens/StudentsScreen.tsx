import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getStudents, toggleStudentStatus } from '../api';
import { Student } from '../types';
import { Button, Card, Avatar } from '../components';

type ManagementStackParamList = {
  Students: undefined;
  CreateStudent: undefined;
  Guardians: undefined;
  CreateGuardian: undefined;
};

export const StudentsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ManagementStackParamList>>();
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [showInactive, setShowInactive] = useState(false);

  const loadStudents = async () => {
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to load students';
      console.error('Load students error:', error);
      Alert.alert('Error', message);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadStudents();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadStudents();
  };

  const handleToggleStatus = async (student: Student) => {
    const action = student.is_active ? 'disable' : 'enable';
    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} Student`,
      `Are you sure you want to ${action} ${student.full_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          style: student.is_active ? 'destructive' : 'default',
          onPress: async () => {
            setTogglingId(student.id);
            try {
              const updated = await toggleStudentStatus(student.id);
              setStudents((prev) =>
                prev.map((s) => (s.id === student.id ? updated : s))
              );
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to update status');
            } finally {
              setTogglingId(null);
            }
          },
        },
      ]
    );
  };

  const filteredStudents = showInactive
    ? students
    : students.filter((s) => s.is_active !== false);

  const activeCount = students.filter((s) => s.is_active !== false).length;
  const inactiveCount = students.filter((s) => s.is_active === false).length;

  const renderStudent = ({ item }: { item: Student }) => {
    const isActive = item.is_active !== false;
    return (
      <Card style={styles.studentCard}>
        <View style={styles.studentRow}>
          <Avatar imageUrl={item.photo_url} name={item.full_name} size={50} />
          <View style={styles.studentInfo}>
            <Text style={[styles.studentName, !isActive && styles.inactive]}>
              {item.full_name}
            </Text>
            <Text style={styles.studentDetail}>
              {item.grade} {item.classroom ? `- ${item.classroom}` : ''}
            </Text>
            <Text style={styles.studentId}>ID: {item.student_id}</Text>
          </View>
          <View style={styles.studentActions}>
            {!isActive && (
              <View style={styles.inactiveBadge}>
                <Text style={styles.inactiveBadgeText}>Disabled</Text>
              </View>
            )}
            <TouchableOpacity
              style={[
                styles.toggleButton,
                isActive ? styles.disableButton : styles.enableButton,
              ]}
              onPress={() => handleToggleStatus(item)}
              disabled={togglingId === item.id}
            >
              <Text style={styles.toggleButtonText}>
                {togglingId === item.id
                  ? '...'
                  : isActive
                  ? 'Disable'
                  : 'Enable'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{activeCount}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, styles.inactiveValue]}>{inactiveCount}</Text>
            <Text style={styles.statLabel}>Disabled</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowInactive(!showInactive)}
        >
          <Text style={styles.filterButtonText}>
            {showInactive ? 'Hide Disabled' : 'Show Disabled'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredStudents}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderStudent}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {isLoading ? 'Loading...' : 'No students found'}
            </Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <Button
          title="Add Student"
          onPress={() => navigation.navigate('CreateStudent')}
          size="large"
          style={styles.addButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  inactiveValue: {
    color: '#ef4444',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  filterButton: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
  },
  filterButtonText: {
    fontSize: 14,
    color: '#6b7280',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  studentCard: {
    padding: 16,
    marginBottom: 12,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  studentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  inactive: {
    color: '#9ca3af',
  },
  studentDetail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  studentId: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  studentActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  inactiveBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  inactiveBadgeText: {
    fontSize: 10,
    color: '#ef4444',
    fontWeight: '500',
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  disableButton: {
    backgroundColor: '#fee2e2',
  },
  enableButton: {
    backgroundColor: '#dcfce7',
  },
  toggleButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1f2937',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  addButton: {
    width: '100%',
  },
  empty: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
  },
});
