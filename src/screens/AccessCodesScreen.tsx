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
import { getAccessCodes, deactivateAccessCode } from '../api';
import { AccessCodeData } from '../types';
import { Button, Card } from '../components';

type ManagementStackParamList = {
  AccessCodes: undefined;
  QRCode: { accessCode: AccessCodeData };
  GenerateCode: undefined;
};

export const AccessCodesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ManagementStackParamList>>();
  const [codes, setCodes] = useState<AccessCodeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCodes = async () => {
    try {
      const data = await getAccessCodes();
      setCodes(data);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to load access codes';
      Alert.alert('Error', message);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCodes();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadCodes();
  };

  const handleDeactivate = (code: AccessCodeData) => {
    Alert.alert(
      'Deactivate Code',
      `Are you sure you want to deactivate this code for ${code.student?.full_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Deactivate',
          style: 'destructive',
          onPress: async () => {
            try {
              await deactivateAccessCode(code.id);
              setCodes((prev) => prev.filter((c) => c.id !== code.id));
              Alert.alert('Success', 'Access code deactivated');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to deactivate code');
            }
          },
        },
      ]
    );
  };

  const renderCode = ({ item }: { item: AccessCodeData }) => (
    <Card style={styles.codeCard}>
      <TouchableOpacity
        style={styles.codeContent}
        onPress={() => navigation.navigate('QRCode', { accessCode: item })}
      >
        <View style={styles.codeHeader}>
          <Text style={styles.studentName}>{item.student?.full_name}</Text>
          <View style={[styles.badge, item.is_valid ? styles.validBadge : styles.invalidBadge]}>
            <Text style={styles.badgeText}>{item.is_valid ? 'Active' : 'Inactive'}</Text>
          </View>
        </View>

        <Text style={styles.codeText}>{item.code}</Text>

        <View style={styles.codeDetails}>
          <Text style={styles.detailText}>
            Guardian: {item.guardian?.full_name}
          </Text>
          <Text style={styles.detailText}>
            Grade: {item.student?.grade}
          </Text>
          {item.expires_at && (
            <Text style={styles.detailText}>
              Expires: {new Date(item.expires_at).toLocaleDateString()}
            </Text>
          )}
          <Text style={styles.detailText}>
            Used: {item.use_count} times
          </Text>
        </View>

        <View style={styles.codeActions}>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => navigation.navigate('QRCode', { accessCode: item })}
          >
            <Text style={styles.viewButtonText}>View QR</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deactivateButton}
            onPress={() => handleDeactivate(item)}
          >
            <Text style={styles.deactivateButtonText}>Deactivate</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={codes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCode}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {isLoading ? 'Loading...' : 'No access codes found'}
            </Text>
            {!isLoading && (
              <Text style={styles.emptyHint}>
                Generate codes from the Guardian details page
              </Text>
            )}
          </View>
        }
      />

      <View style={styles.footer}>
        <Button
          title="Generate New Code"
          onPress={() => navigation.navigate('GenerateCode')}
          size="large"
          style={styles.generateButton}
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
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  codeCard: {
    padding: 16,
    marginBottom: 12,
  },
  codeContent: {},
  codeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  validBadge: {
    backgroundColor: '#dcfce7',
  },
  invalidBadge: {
    backgroundColor: '#fee2e2',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1f2937',
  },
  codeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb',
    letterSpacing: 2,
    marginBottom: 12,
  },
  codeDetails: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  codeActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  viewButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  deactivateButton: {
    flex: 1,
    backgroundColor: '#fee2e2',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  deactivateButtonText: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '600',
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
  generateButton: {
    width: '100%',
  },
  empty: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
});
