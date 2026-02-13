import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useAuthStore, useSettingsStore, useOfflineStore } from '../store';
import { Button, Input, Card } from '../components';

export const SettingsScreen: React.FC = () => {
  const { user, school, logout } = useAuthStore();
  const { serverUrl, setServerUrl, loadSettings } = useSettingsStore();
  const { pendingTransits, syncPending, isSyncing } = useOfflineStore();

  const [editingUrl, setEditingUrl] = useState(false);
  const [newUrl, setNewUrl] = useState(serverUrl);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    setNewUrl(serverUrl);
  }, [serverUrl]);

  const handleSaveUrl = async () => {
    if (!newUrl.trim()) {
      Alert.alert('Error', 'Please enter a server URL');
      return;
    }

    try {
      await setServerUrl(newUrl.trim());
      setEditingUrl(false);
      Alert.alert('Success', 'Server URL updated. Please log in again.');
      await logout();
    } catch (error) {
      Alert.alert('Error', 'Failed to update server URL');
    }
  };

  const handleSync = async () => {
    const result = await syncPending();
    if (result.success > 0 || result.failed > 0) {
      Alert.alert(
        'Sync Complete',
        `Synced: ${result.success}\nFailed: ${result.failed}`
      );
    } else {
      Alert.alert('No pending items', 'All data is synced.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {school && (
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>School</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Name</Text>
            <Text style={styles.value}>{school.name}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Code</Text>
            <Text style={[styles.value, styles.codeValue]}>{school.code}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Timezone</Text>
            <Text style={styles.value}>{school.timezone}</Text>
          </View>
        </Card>
      )}

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>User</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{user?.name || 'N/A'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user?.email || 'N/A'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Role</Text>
          <Text style={styles.value}>
            {user?.role === 'school_admin' ? 'School Admin' : user?.role === 'staff' ? 'Staff' : user?.role || 'N/A'}
          </Text>
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Server</Text>
        {editingUrl ? (
          <>
            <Input
              value={newUrl}
              onChangeText={setNewUrl}
              placeholder="https://your-server.com"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            <View style={styles.urlActions}>
              <Button
                title="Cancel"
                onPress={() => {
                  setEditingUrl(false);
                  setNewUrl(serverUrl);
                }}
                variant="outline"
                size="small"
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Save"
                onPress={handleSaveUrl}
                size="small"
                style={{ flex: 1 }}
              />
            </View>
          </>
        ) : (
          <TouchableOpacity onPress={() => setEditingUrl(true)}>
            <View style={styles.row}>
              <Text style={styles.label}>URL</Text>
              <Text style={[styles.value, styles.link]}>{serverUrl}</Text>
            </View>
          </TouchableOpacity>
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Offline Data</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Pending Syncs</Text>
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingCount}>{pendingTransits.length}</Text>
          </View>
        </View>
        {pendingTransits.length > 0 && (
          <Button
            title="Sync Now"
            onPress={handleSync}
            loading={isSyncing}
            variant="outline"
            size="small"
            style={styles.syncButton}
          />
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Version</Text>
          <Text style={styles.value}>1.0.0</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>App</Text>
          <Text style={styles.value}>CampusGate Mobile</Text>
        </View>
      </Card>

      <Button
        title="Logout"
        onPress={handleLogout}
        variant="danger"
        size="large"
        style={styles.logoutButton}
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
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  label: {
    fontSize: 16,
    color: '#1f2937',
  },
  value: {
    fontSize: 16,
    color: '#6b7280',
  },
  link: {
    color: '#2563eb',
  },
  codeValue: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
    color: '#1f2937',
  },
  urlActions: {
    flexDirection: 'row',
    marginTop: 8,
  },
  pendingBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
  },
  syncButton: {
    marginTop: 12,
  },
  logoutButton: {
    marginTop: 8,
  },
});
