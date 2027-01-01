import React, { useCallback, useRef, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, ActivityIndicator } from 'react-native';
import { TimeRecordDataForGet } from '../../types/TimeRecord';
import { styles } from '@root/src/components/report/List.styles';
import { CategoryManager } from '@domain/Category';
import { useFocusEffect } from '@react-navigation/native';
import { timeRecordService } from '@services/firestore/timeRecordService';
import EditRecordModal from './EditRecordModal';

type FirestoreTimestamp = {
  seconds: number;
  nanoseconds: number;
  type?: string;
};

type Page = Awaited<ReturnType<typeof timeRecordService.getPage>>;

const ReportList = ({ userId }: { userId: string }) => {
  const [page, setPage] = useState<Page>({ records: [], cursor: undefined });
  const [categoryManager, setCategoryManager] = useState<CategoryManager | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState<'refresh' | 'more' | null>(null);
  const request = useRef(0);
  const busy = useRef(false);
  const timeRecords = page.records;
  const [selectedRecord, setSelectedRecord] = useState<TimeRecordDataForGet | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const load = useCallback(async (cursor?: Page['cursor']) => {
    if (cursor && busy.current) return;
    busy.current = true;
    const id = ++request.current;
    setIsLoading(!cursor);
    setLoadingMore(!!cursor);
    setFailed(null);
    try {
      const [next, manager] = await Promise.all([
        timeRecordService.getPage(userId, cursor),
        cursor ? null : CategoryManager.create(userId),
      ]);
      if (id !== request.current) return;
      if (manager) setCategoryManager(manager);
      setPage(previous => {
        if (!cursor) return next;
        const ids = new Set(previous.records.map(record => record.id));
        return {
          records: [...previous.records, ...next.records.filter(record => !ids.has(record.id))],
          cursor: next.cursor,
        };
      });
    } catch (error) {
      if (id === request.current) {
        console.error('Error loading records:', error);
        setFailed(cursor ? 'more' : 'refresh');
      }
    } finally {
      if (id === request.current) {
        busy.current = false;
        setIsLoading(false);
        setLoadingMore(false);
      }
    }
  }, [userId]);

  useFocusEffect(useCallback(() => {
    load();
    return () => { request.current++; };
  }, [load]));

  const onRefresh = () => load();

  const formatDateTime = (date: FirestoreTimestamp) => {
    const d = new Date(date.seconds * 1000);
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${month}/${day} ${hours}:${minutes}`;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getCategoryIcon = (categoryId: string) => {
    if (!categoryManager) return '📋';
    const category = categoryManager.getAllCategories().find(cat => cat.id === categoryId);
    return category?.icon || '📋';
  };

  const getCategoryLabel = (categoryId: string) => {
    if (!categoryManager) return 'Unknown';
    const category = categoryManager.getAllCategories().find(cat => cat.id === categoryId);
    return category?.label || 'Unknown';
  };

  const handleRecordPress = (record: TimeRecordDataForGet) => {
    setSelectedRecord(record);
    setModalVisible(true);
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setSelectedRecord(null);
  };

  const handleModalSave = () => {
    onRefresh();
  };

  const renderTimeRecord = ({ item }: { item: TimeRecordDataForGet }) => (
    <TouchableOpacity 
      style={styles.recordItem} 
      onPress={() => handleRecordPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.dateTimeContainer}>
        <Text style={styles.dateTimeText}>{formatDateTime(item.startTime)}</Text>
        <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
      </View>
      
      <View style={styles.projectIconContainer}>
        <View style={styles.projectIcon}>
          <Text style={styles.projectIconText}>{getCategoryIcon(item.categoryId)}</Text>
        </View>
      </View>
      
      <View style={styles.projectInfoContainer}>
        <Text style={styles.projectName}>{getCategoryLabel(item.categoryId)}</Text>
        <Text style={styles.taskText} numberOfLines={2}>{item.task}</Text>
      </View>
    </TouchableOpacity>
  );

  if (isLoading && timeRecords.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>読み込み中...</Text>
      </View>
    );
  }

  if (failed === 'refresh') {
    return <Text accessibilityRole="button" onPress={onRefresh}>取得に失敗しました。タップして再試行</Text>;
  }

  if (timeRecords.length === 0) {
    return (
      <FlatList
        data={[]}
        renderItem={() => null}
        keyExtractor={() => 'empty'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.emptyContainer}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={onRefresh}
            colors={['#2563eb']}
            tintColor="#2563eb"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>記録されたデータがありません</Text>
            <Text style={styles.emptySubtext}>時間記録を開始すると、ここに表示されます</Text>
          </View>
        }
      />
    );
  }

  return (
    <>
      <FlatList
        data={timeRecords}
        onEndReached={() => { if (page.cursor && !failed) load(page.cursor); }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={failed === 'more' ? (
          <Text accessibilityRole="button" onPress={() => load(page.cursor)}>取得に失敗しました。タップして再試行</Text>
        ) : loadingMore ? <ActivityIndicator /> : undefined}
        renderItem={renderTimeRecord}
        keyExtractor={(item) => item.id || item.startTime.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={onRefresh}
            colors={['#2563eb']}
            tintColor="#2563eb"
          />
        }
      />
      
      <EditRecordModal
        visible={modalVisible}
        record={selectedRecord}
        categoryManager={categoryManager}
        userId={userId}
        onClose={handleModalClose}
        onSave={handleModalSave}
      />
    </>
  );
};

export default ReportList; 