import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  Alert,
  TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useBLEService } from '../services/BLEService';
import { useUser } from '../context/UserContext';
import AdCard from '../components/AdCard';

const MarketplaceScreen = () => {
  const navigation = useNavigation();
  const { receivedMessages, startScanning, stopScanning, isScanning } = useBLEService();
  const { user } = useUser();
  
  const [ads, setAds] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    startScanning();
    return () => {
      stopScanning();
    };
  }, []);

  useEffect(() => {
    const adsFromMessages = receivedMessages
      .filter(msg => msg.data && msg.data.ads)
      .flatMap(msg => 
        msg.data.ads.map(ad => ({
          ...ad,
          deviceId: msg.deviceId,
          deviceName: msg.deviceName,
          distance: msg.distance,
          signalStrength: msg.signalStrength,
          timestamp: msg.timestamp,
          author: msg.data.user
        }))
      )
      .sort((a, b) => b.signalStrength - a.signalStrength);

    setAds(adsFromMessages);
  }, [receivedMessages]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await stopScanning();
      await startScanning();
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleAdPress = (ad) => {
    navigation.navigate('AdDetail', { ad });
  };

  const handleChatPress = (ad) => {
    navigation.navigate('Chat', { 
      deviceId: ad.deviceId,
      deviceName: ad.deviceName,
      author: ad.author
    });
  };

  const filteredAds = ads.filter(ad => {
    if (filter === 'all') return true;
    return ad.type === filter;
  });

  const renderAd = ({ item }) => (
    <AdCard
      ad={item}
      onPress={() => handleAdPress(item)}
      onChat={() => handleChatPress(item)}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="storefront-outline" size={64} color="#ccc" />
      <Text style={styles.emptyTitle}>Пока нет объявлений</Text>
      <Text style={styles.emptyText}>
        {isScanning 
          ? 'Ищем соседей поблизости...' 
          : 'Включите Bluetooth и начните поиск соседей'
        }
      </Text>
      {!isScanning && (
        <TouchableOpacity style={styles.startScanButton} onPress={startScanning}>
          <Text style={styles.startScanButtonText}>Начать поиск</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>
        Объявления поблизости ({filteredAds.length})
      </Text>
      
      <View style={styles.filterContainer}>
        {['all', 'sell', 'buy', 'service', 'giveaway'].map((filterType) => (
          <TouchableOpacity
            key={filterType}
            style={[
              styles.filterButton,
              filter === filterType && styles.filterButtonActive
            ]}
            onPress={() => setFilter(filterType)}
          >
            <Text style={[
              styles.filterButtonText,
              filter === filterType && styles.filterButtonTextActive
            ]}>
              {getFilterLabel(filterType)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const getFilterLabel = (filterType) => {
    switch (filterType) {
      case 'all': return 'Все';
      case 'sell': return 'Продажа';
      case 'buy': return 'Покупка';
      case 'service': return 'Услуги';
      case 'giveaway': return 'Даром';
      default: return filterType;
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredAds}
        renderItem={renderAd}
        keyExtractor={(item, index) => `${item.deviceId}-${item.id || index}`}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#007AFF"
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContainer: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
    marginBottom: 8,
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  startScanButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  startScanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MarketplaceScreen;
