import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import SignalStrengthIndicator from '../components/SignalStrengthIndicator';

const { width } = Dimensions.get('window');

const AdDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { ad } = route.params;

  const handleChatPress = () => {
    navigation.navigate('Chat', {
      deviceId: ad.deviceId,
      deviceName: ad.deviceName,
      author: ad.author
    });
  };

  const handleCallPress = () => {
    if (ad.author?.phone) {
      Alert.alert(
        'Позвонить',
        `Позвонить ${ad.author.name} по номеру ${ad.author.phone}?`,
        [
          { text: 'Отмена', style: 'cancel' },
          { text: 'Позвонить', onPress: () => {
            Alert.alert('Информация', 'Функция звонка будет доступна в полной версии');
          }}
        ]
      );
    } else {
      Alert.alert('Ошибка', 'Номер телефона не указан');
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAdTypeText = (type) => {
    switch (type) {
      case 'sell':
        return 'Продажа';
      case 'buy':
        return 'Покупка';
      case 'service':
        return 'Услуга';
      case 'giveaway':
        return 'Даром';
      default:
        return 'Объявление';
    }
  };

  const getAdTypeIcon = (type) => {
    switch (type) {
      case 'sell':
        return 'cash';
      case 'buy':
        return 'card';
      case 'service':
        return 'construct';
      case 'giveaway':
        return 'gift';
      default:
        return 'ellipse';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.imageContainer}>
        {ad.image ? (
          <Image source={{ uri: ad.image }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name="image-outline" size={80} color="#ccc" />
          </View>
        )}
        
        <View style={styles.typeBadge}>
          <Ionicons name={getAdTypeIcon(ad.type)} size={20} color="#fff" />
          <Text style={styles.typeText}>{getAdTypeText(ad.type)}</Text>
        </View>

        <View style={styles.locationBadge}>
          <SignalStrengthIndicator strength={ad.signalStrength} />
          <Text style={styles.distanceText}>
            {ad.distance ? `${Math.round(ad.distance)}м` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{ad.title}</Text>
          {ad.price && (
            <Text style={styles.price}>{ad.price} ₽</Text>
          )}
        </View>

        <Text style={styles.description}>{ad.description}</Text>

        {ad.category && (
          <View style={styles.categoryContainer}>
            <Text style={styles.categoryLabel}>Категория:</Text>
            <Text style={styles.category}>{ad.category}</Text>
          </View>
        )}

        <View style={styles.authorSection}>
          <View style={styles.authorInfo}>
            <View style={styles.authorAvatar}>
              <Text style={styles.authorInitial}>
                {ad.author?.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
            <View style={styles.authorDetails}>
              <Text style={styles.authorName}>{ad.author?.name || 'Неизвестно'}</Text>
              <Text style={styles.authorPhone}>{ad.author?.phone || 'Телефон не указан'}</Text>
            </View>
          </View>

          <View style={styles.contactButtons}>
            <TouchableOpacity style={styles.chatButton} onPress={handleChatPress}>
              <Ionicons name="chatbubble-outline" size={20} color="#007AFF" />
              <Text style={styles.chatButtonText}>Чат</Text>
            </TouchableOpacity>

            {ad.author?.phone && (
              <TouchableOpacity style={styles.callButton} onPress={handleCallPress}>
                <Ionicons name="call-outline" size={20} color="#fff" />
                <Text style={styles.callButtonText}>Позвонить</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.metaInfo}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.metaText}>Размещено: {formatDate(ad.timestamp)}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={16} color="#666" />
            <Text style={styles.metaText}>
              {ad.distance ? `В ${Math.round(ad.distance)}м от вас` : 'Расстояние неизвестно'}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  imageContainer: {
    position: 'relative',
    height: 250,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  locationBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 16,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  categoryContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  categoryLabel: {
    fontSize: 16,
    color: '#666',
    marginRight: 8,
  },
  category: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  authorSection: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 20,
    marginBottom: 20,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  authorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  authorInitial: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  authorPhone: {
    fontSize: 14,
    color: '#666',
  },
  contactButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f0f8ff',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  chatButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#007AFF',
  },
  callButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  metaInfo: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
});

export default AdDetailScreen;
