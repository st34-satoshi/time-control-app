import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { styles } from '@root/src/components/common/HeaderTab.styles';
import ReportList from '@components/report/List';
import { Chart } from '@root/src/components/report/Chart/index';
import { useAuth } from '@contexts/AuthContext';

const Report = () => {
  const [activeTab, setActiveTab] = useState<'list' | 'chart'>('list');

  const { user } = useAuth();
  if (!user) return null;

  return (
    <View style={styles.container}>
      
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'list' && styles.tabActive]}
          onPress={() => setActiveTab('list')}
        >
          <Text style={[styles.tabText, activeTab === 'list' && styles.tabTextActive]}>
            📋 リスト表示
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'chart' && styles.tabActive]}
          onPress={() => setActiveTab('chart')}
        >
          <Text style={[styles.tabText, activeTab === 'chart' && styles.tabTextActive]}>
            📊 グラフ表示
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.content}>
        <View style={styles.tabContent}>
          {activeTab === 'list' ? (
            <ReportList key={user.uid} userId={user.uid} />
          ) : (
            <Chart key={user.uid} userId={user.uid} />
          )}
        </View>
      </View>
    </View>
  );
};

export default Report; 