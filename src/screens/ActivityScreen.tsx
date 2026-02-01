import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getTodayData } from '../api';
import { TransitLogItem, Card } from '../components';
import { TransitLog } from '../types';

type FilterType = 'all' | 'drop_off' | 'pick_up';

export const ActivityScreen: React.FC = () => {
  const [filter, setFilter] = useState<FilterType>('all');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['todayData'],
    queryFn: getTodayData,
    refetchInterval: 30000,
  });

  const filteredLogs = data?.logs.filter((log) => {
    if (filter === 'all') return true;
    return log.transit_type === filter;
  }) || [];

  const renderItem = useCallback(({ item }: { item: TransitLog }) => {
    return <TransitLogItem log={item} />;
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{data?.stats.students_at_school || 0}</Text>
          <Text style={styles.statLabel}>At School</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={[styles.statValue, styles.dropOffColor]}>{data?.stats.drop_offs || 0}</Text>
          <Text style={styles.statLabel}>Drop Offs</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={[styles.statValue, styles.pickUpColor]}>{data?.stats.pick_ups || 0}</Text>
          <Text style={styles.statLabel}>Pick Ups</Text>
        </Card>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'drop_off' && styles.filterButtonActive]}
          onPress={() => setFilter('drop_off')}
        >
          <Text style={[styles.filterText, filter === 'drop_off' && styles.filterTextActive]}>
            Drop Offs
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'pick_up' && styles.filterButtonActive]}
          onPress={() => setFilter('pick_up')}
        >
          <Text style={[styles.filterText, filter === 'pick_up' && styles.filterTextActive]}>
            Pick Ups
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Today's Activity</Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No transit activity today</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredLogs}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#2563eb" />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  dropOffColor: {
    color: '#16a34a',
  },
  pickUpColor: {
    color: '#2563eb',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  filterButtonActive: {
    backgroundColor: '#fff',
  },
  filterText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#1f2937',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
  },
});
