import React, { createContext, useContext, useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

const SERVICE_UUID = '12345678-1234-1234-1234-123456789ABC';
const CHARACTERISTIC_UUID = '87654321-4321-4321-4321-CBA987654321';
const DEVICE_NAME = 'Doorstep30';

const MESSAGE_TYPES = {
  ADVERTISEMENT: 'advertisement',
  MESSAGE: 'message',
  HEARTBEAT: 'heartbeat',
  USER_INFO: 'user_info'
};

const BLEServiceContext = createContext();

export const useBLEService = () => {
  const context = useContext(BLEServiceContext);
  if (!context) {
    throw new Error('useBLEService must be used within BLEServiceProvider');
  }
  return context;
};

export const BLEServiceProvider = ({ children }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [isAdvertising, setIsAdvertising] = useState(false);
  const [connectedDevices, setConnectedDevices] = useState(new Map());
  const [receivedMessages, setReceivedMessages] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    initializeServices();
    return () => {
      stopAllServices();
    };
  }, []);

  const initializeServices = async () => {
    try {
      await requestPermissions();
      await initializeLocation();
      console.log('Services initialized successfully');
    } catch (error) {
      console.error('Error initializing services:', error);
      Alert.alert('Ошибка', 'Не удалось инициализировать сервисы');
    }
  };

  const requestPermissions = async () => {
    try {
      const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
      if (locationStatus !== 'granted') {
        throw new Error('Location permission not granted');
      }
      console.log('Permissions granted');
    } catch (error) {
      console.error('Permission error:', error);
    }
  };

  const initializeLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({});
      setUserLocation(location.coords);
      console.log('Location initialized:', location.coords);
      
      const locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 30000,
          distanceInterval: 10,
        },
        (location) => {
          setUserLocation(location.coords);
        }
      );
      
      return locationSubscription;
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  };

  const getSignalStrength = (distance) => {
    if (distance <= 30) return 5;
    if (distance <= 50) return 4;
    if (distance <= 100) return 3;
    if (distance <= 200) return 2;
    if (distance <= 500) return 1;
    return 0;
  };

  const startAdvertising = async (userData) => {
    try {
      setUserInfo(userData);
      setIsAdvertising(true);
      console.log('Started advertising with user data:', userData);
      simulateNearbyDevices(userData);
    } catch (error) {
      console.error('Error starting advertising:', error);
    }
  };

  const stopAdvertising = async () => {
    try {
      setIsAdvertising(false);
      console.log('Stopped advertising');
    } catch (error) {
      console.error('Error stopping advertising:', error);
    }
  };

  const startScanning = async () => {
    try {
      setIsScanning(true);
      console.log('Started scanning for nearby devices');
      setTimeout(() => {
        simulateFoundDevices();
      }, 2000);
    } catch (error) {
      console.error('Error starting scan:', error);
      setIsScanning(false);
    }
  };

  const stopScanning = async () => {
    try {
      setIsScanning(false);
      console.log('Stopped scanning');
    } catch (error) {
      console.error('Error stopping scan:', error);
    }
  };

  const simulateNearbyDevices = (userData) => {
    const mockAds = [
      {
        id: '1',
        type: 'sell',
        title: 'Продаю iPhone 13',
        description: 'Отличное состояние, 128GB, черный',
        price: 45000,
        category: 'Электроника',
        image: null,
        timestamp: Date.now() - 1000 * 60 * 30,
      },
      {
        id: '2',
        type: 'service',
        title: 'Ремонт компьютеров',
        description: 'Настройка, установка ПО, диагностика',
        price: 2000,
        category: 'Услуги',
        image: null,
        timestamp: Date.now() - 1000 * 60 * 60,
      }
    ];

    setTimeout(() => {
      mockAds.forEach((ad, index) => {
        const mockDevice = {
          deviceId: `device_${index + 1}`,
          deviceName: `Сосед ${index + 1}`,
          data: {
            user: {
              name: `Сосед ${index + 1}`,
              phone: `+7 (999) 123-4${index + 1}${index + 1}${index + 1}`,
              description: 'Привет соседи!'
            },
            ads: [ad]
          },
          location: {
            latitude: userLocation.latitude + (Math.random() - 0.5) * 0.001,
            longitude: userLocation.longitude + (Math.random() - 0.5) * 0.001,
          },
          timestamp: ad.timestamp,
          lastSeen: Date.now()
        };

        const distance = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          mockDevice.location.latitude,
          mockDevice.location.longitude
        );

        const signalStrength = getSignalStrength(distance);

        setReceivedMessages(prev => {
          const existingIndex = prev.findIndex(msg => msg.deviceId === mockDevice.deviceId);
          const messageData = {
            ...mockDevice,
            distance,
            signalStrength,
          };

          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = messageData;
            return updated;
          } else {
            return [...prev, messageData];
          }
        });
      });
    }, 3000);
  };

  const simulateFoundDevices = () => {
    const mockCompanionAds = [
      {
        id: 'comp_1',
        type: 'companion',
        activity: 'drinking',
        description: 'Хочу выпить вина вечером, кто со мной?',
        time: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(),
        maxPeople: 3,
        location: 'У меня дома',
        preferences: 'Возраст 25-35 лет',
        timestamp: Date.now() - 1000 * 60 * 15,
      }
    ];

    mockCompanionAds.forEach((ad, index) => {
      const mockDevice = {
        deviceId: `companion_device_${index + 1}`,
        deviceName: `Сосед ${index + 3}`,
        data: {
          user: {
            name: `Сосед ${index + 3}`,
            phone: `+7 (999) 123-4${index + 3}${index + 3}${index + 3}`,
            description: 'Люблю весело проводить время'
          },
          companionAds: [ad]
        },
        location: {
          latitude: userLocation.latitude + (Math.random() - 0.5) * 0.001,
          longitude: userLocation.longitude + (Math.random() - 0.5) * 0.001,
        },
        timestamp: ad.timestamp,
        lastSeen: Date.now()
      };

      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        mockDevice.location.latitude,
        mockDevice.location.longitude
      );

      const signalStrength = getSignalStrength(distance);

      setReceivedMessages(prev => {
        const existingIndex = prev.findIndex(msg => msg.deviceId === mockDevice.deviceId);
        const messageData = {
          ...mockDevice,
          distance,
          signalStrength,
        };

        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = messageData;
          return updated;
        } else {
          return [...prev, messageData];
        }
      });
    });
  };

  const sendMessage = async (targetDeviceId, message) => {
    try {
      const messageData = {
        deviceId: 'local',
        targetDeviceId,
        type: MESSAGE_TYPES.MESSAGE,
        data: message,
        timestamp: Date.now()
      };

      setReceivedMessages(prev => [...prev, messageData]);
      console.log('Message sent:', messageData);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const stopAllServices = async () => {
    try {
      await stopScanning();
      await stopAdvertising();
      console.log('All services stopped');
    } catch (error) {
      console.error('Error stopping services:', error);
    }
  };

  const value = {
    isScanning,
    isAdvertising,
    connectedDevices,
    receivedMessages,
    userLocation,
    userInfo,
    startAdvertising,
    stopAdvertising,
    startScanning,
    stopScanning,
    sendMessage,
    calculateDistance,
    getSignalStrength,
    MESSAGE_TYPES
  };

  return (
    <BLEServiceContext.Provider value={value}>
      {children}
    </BLEServiceContext.Provider>
  );
};