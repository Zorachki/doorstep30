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
import SignalStrengthIndicator from '../components/SignalStrengthIndicator';

const CompanionsScreen = () => {
  const navigation = useNavigation();
  const { receivedMessages, startScanning, stopScanning, isScanning } = useBLEService();
  const { user } = useUser();
  
  const [companionAds, setCompanionAds] = useState([]);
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
      .filter(msg => msg.data && msg.data.companionAds)
      .flatMap(msg => 
        msg.data.companionAds.map(ad => ({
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

    setCompanionAds(adsFromMessages);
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
    navigation.navigate('CompanionAdDetail', { ad });
  };

  const handleChatPress = (ad) => {
    navigation.navigate('CompanionChat', { 
      deviceId: ad.deviceId,
      deviceName: ad.deviceName,
      author: ad.author
    });
  };

  const filteredAds = companionAds.filter(ad => {
    if (filter === 'all') return true;
    return ad.activity === filter;
  });

  const renderCompanionAd = ({ item }) => (
    <View style={styles.companionCard}>
      <View style={styles.cardHeader}>
        <View style={styles.activityIcon}>
          <Ionicons name={getActivityIcon(item.activity)} size={24} color="#007AFF" />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.activityTitle}>{getActivityTitle(item.activity)}</Text>
          <Text style={styles.authorName}>{item.author?.name || 'Неизвестно'}</Text>
        </View>
        <View style={styles.signalContainer}>
          <SignalStrengthIndicator strength={item.signalStrength} showText={false} />
        </View>
      </View>

      <Text style={styles.description} numberOfLines={3}>
        {item.description}
      </Text>

      <View style={styles.cardFooter}>
        <View style={styles.timeInfo}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.timeText}>{formatTime(item.time)}</Text>
        </View>
        
        <View style={styles.distanceInfo}>
          <Text style={styles.distanceText}>
            {item.distance ? `${Math.round(item.distance)}м` : ''}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.joinButton}
          onPress={() => handleChatPress(item)}
        >
          <Ionicons name="chatbubble-outline" size={16} color="#007AFF" />
          <Text style={styles.joinButtonText}>Написать</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const getActivityIcon = (activity) => {
    switch (activity) {
      case 'drinking':
        return 'wine-outline';
      case 'party':
        return 'musical-notes-outline';
      case 'sports':
        return 'football-outline';
      case 'gaming':
        return 'game-controller-outline';
      case 'walking':
        return 'walk-outline';
      case 'coffee':
        return 'cafe-outline';
      default:
        return 'people-outline';
    }
  };

  const getActivityTitle = (activity) => {
    switch (activity) {
      case 'drinking':
        return 'Побухать';
      case 'party':
        return 'Тусовка';
      case 'sports':
        return 'Спорт';
      case 'gaming':
        return 'Игры';
      case 'walking':
        return 'Прогулка';
      case 'coffee':
        return 'Кофе';
      default:
        return 'Компания';
    }
  };

  const formatTime = (timeString) => {
    try {
      const time = new Date(timeString);
      const now = new Date();
      const diffInHours = (time - now) / (1000 * 60 * 60);
      
      if (diffInHours < 0) {
        return 'Прошло';
      } else if (diffInHours < 1) {
        const minutes = Math.floor(diffInHours * 60);
        return `через ${minutes}м`;
      } else if (diffInHours < 24) {
        return `через ${Math.floor(diffInHours)}ч`;
      } else {
        return time.toLocaleDateString('ru-RU');
      }
    } catch {
      return timeString;
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="people-outline" size={64} color="#ccc" />
      <Text style={styles.emptyTitle}>Пока никто не ищет компанию</Text>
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
        Ищут компанию ({filteredAds.length})
      </Text>
      
      <View style={styles.filterContainer}>
        {['all', 'drinking', 'party', 'sports', 'gaming', 'walking', 'coffee'].map((filterType) => (
          <TouchableOpacity
            key={filterType}
            style={[
              styles.filterButton,
              filter === filterType && styles.filterButtonActive
            ]}
            onPress={() => setFilter(filterType)}
          >
            <Ionicons 
              name={getActivityIcon(filterType)} 
              size={16} 
              color={filter === filterType ? '#fff' : '#666'} 
            />
            <Text style={[
              styles.filterButtonText,
              filter === filterType && styles.filterButtonTextActive
            ]}>
              {getActivityTitle(filterType)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredAds}
        renderItem={renderCompanionAd}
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
    flexDirection: 'row',
    alignItems: 'center',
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
    marginLeft: 4,
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  companionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  authorName: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  signalContainer: {
    marginLeft: 12,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  distanceInfo: {
    marginHorizontal: 12,
  },
  distanceText: {
    fontSize: 12,
    color: '#666',
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f8ff',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  joinButtonText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
    marginLeft: 4,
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

export default CompanionsScreen;
