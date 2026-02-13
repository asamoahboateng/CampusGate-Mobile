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
import { getGuardians, toggleGuardianStatus } from '../api';
import { Guardian } from '../types';
import { Button, Card, Avatar } from '../components';

type ManagementStackParamList = {
  Students: undefined;
  CreateStudent: undefined;
  Guardians: undefined;
  CreateGuardian: undefined;
};

export const GuardiansScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ManagementStackParamList>>();
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [showInactive, setShowInactive] = useState(false);

  const loadGuardians = async () => {
    try {
      const data = await getGuardians();
      setGuardians(data);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to load guardians';
      console.error('Load guardians error:', error);
      Alert.alert('Error', message);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadGuardians();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadGuardians();
  };

  const handleToggleStatus = async (guardian: Guardian) => {
    const action = guardian.is_active ? 'disable' : 'enable';
    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} Guardian`,
      `Are you sure you want to ${action} ${guardian.full_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          style: guardian.is_active ? 'destructive' : 'default',
          onPress: async () => {
            setTogglingId(guardian.id);
            try {
              const updated = await toggleGuardianStatus(guardian.id);
              setGuardians((prev) =>
                prev.map((g) => (g.id === guardian.id ? updated : g))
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

  const filteredGuardians = showInactive
    ? guardians
    : guardians.filter((g) => g.is_active !== false);

  const activeCount = guardians.filter((g) => g.is_active !== false).length;
  const inactiveCount = guardians.filter((g) => g.is_active === false).length;

  const renderGuardian = ({ item }: { item: Guardian }) => {
    const isActive = item.is_active !== false;
    return (
      <Card style={styles.guardianCard}>
        <View style={styles.guardianRow}>
          <Avatar imageUrl={item.photo_url} name={item.full_name} size={50} />
          <View style={styles.guardianInfo}>
            <Text style={[styles.guardianName, !isActive && styles.inactive]}>
              {item.full_name}
            </Text>
            {item.relationship && (
              <Text style={styles.guardianDetail}>{item.relationship}</Text>
            )}
            {item.phone && (
              <Text style={styles.guardianContact}>{item.phone}</Text>
            )}
            {item.email && (
              <Text style={styles.guardianContact}>{item.email}</Text>
            )}
            {item.students && item.students.length > 0 && (
              <Text style={styles.studentCount}>
                {item.students.length} student{item.students.length > 1 ? 's' : ''}
              </Text>
            )}
          </View>
          <View style={styles.guardianActions}>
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
        data={filteredGuardians}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderGuardian}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {isLoading ? 'Loading...' : 'No guardians found'}
            </Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <Button
          title="Add Guardian"
          onPress={() => navigation.navigate('CreateGuardian')}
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
  guardianCard: {
    padding: 16,
    marginBottom: 12,
  },
  guardianRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guardianInfo: {
    flex: 1,
    marginLeft: 12,
  },
  guardianName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  inactive: {
    color: '#9ca3af',
  },
  guardianDetail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  guardianContact: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  studentCount: {
    fontSize: 12,
    color: '#2563eb',
    marginTop: 4,
  },
  guardianActions: {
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
