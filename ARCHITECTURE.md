# 🏗️ Doorstep30 - Архитектура данных

## 🎯 **Концепция: Полностью децентрализованное хранение**

### 📱 **Принцип работы:**
- **Нет центрального сервера** - все данные хранятся локально на устройствах
- **BLE синхронизация** - устройства обмениваются данными напрямую
- **Mesh сеть** - каждый телефон становится узлом сети

## 🗄️ **Структура данных**

### **Локальное хранение на каждом устройстве:**

```javascript
// LocalStorage/AsyncStorage структура
{
  // Пользовательские данные
  "user": {
    "id": "uuid",
    "name": "Иван",
    "phone": "+7 999 123-45-67",
    "description": "Привет соседи!",
    "location": {
      "lat": 55.7558,
      "lon": 37.6176
    },
    "createdAt": "2024-01-01T00:00:00Z"
  },
  
  // Мои объявления
  "myAds": [
    {
      "id": "uuid",
      "type": "sell|buy|service|giveaway",
      "title": "Продаю iPhone",
      "description": "Отличное состояние",
      "price": 45000,
      "category": "Электроника",
      "image": "base64_or_url",
      "createdAt": "2024-01-01T00:00:00Z",
      "isActive": true
    }
  ],
  
  // Мои события
  "myEvents": [
    {
      "id": "uuid",
      "type": "drinking|sports|party|gaming|walking|coffee",
      "title": "Ищу компанию для вина",
      "description": "Хочу выпить вина вечером",
      "time": "2024-01-01T20:00:00Z",
      "maxPeople": 3,
      "location": "У меня дома",
      "preferences": "Возраст 25-35 лет",
      "createdAt": "2024-01-01T00:00:00Z",
      "isActive": true
    }
  ],
  
  // Кэш объявлений от соседей
  "neighborAds": {
    "deviceId1": {
      "user": { /* данные пользователя */ },
      "ads": [ /* объявления */ ],
      "events": [ /* события */ ],
      "lastSeen": "2024-01-01T00:00:00Z",
      "distance": 25,
      "signalStrength": 5
    }
  },
  
  // История чатов
  "chats": {
    "deviceId1": [
      {
        "id": "uuid",
        "text": "Привет! Интересует iPhone",
        "sender": "me|other",
        "timestamp": "2024-01-01T00:00:00Z",
        "status": "sent|delivered|read"
      }
    ]
  },
  
  // Настройки приложения
  "settings": {
    "theme": "light|dark",
    "notifications": true,
    "autoSync": true,
    "syncInterval": 30000, // 30 секунд
    "maxDistance": 500, // метров
    "language": "ru"
  }
}
```

## 🔄 **Синхронизация данных**

### **BLE Advertising (Broadcast):**
```javascript
// Каждые 30 секунд устройство транслирует:
const broadcastData = {
  type: "user_data",
  user: userData,
  ads: myActiveAds,
  events: myActiveEvents,
  timestamp: Date.now(),
  location: currentLocation
};

// Через BLE Manufacturer Data
Bluetooth.startAdvertising({
  manufacturerData: JSON.stringify(broadcastData)
});
```

### **BLE Scanning (Receive):**
```javascript
// Постоянно сканируем соседние устройства
Bluetooth.startScanning({
  onDeviceFound: (device) => {
    const data = JSON.parse(device.manufacturerData);
    
    // Обновляем кэш соседей
    updateNeighborCache(device.id, data);
    
    // Пересчитываем расстояние
    const distance = calculateDistance(
      myLocation, 
      data.location
    );
    
    // Обновляем UI с новыми данными
    updateUI(data, distance);
  }
});
```

## 📊 **Алгоритмы синхронизации**

### **1. Обновление данных:**
```javascript
function updateNeighborCache(deviceId, newData) {
  const existing = neighborAds[deviceId];
  
  if (!existing || newData.timestamp > existing.lastSeen) {
    neighborAds[deviceId] = {
      ...newData,
      lastSeen: Date.now(),
      distance: calculateDistance(myLocation, newData.location)
    };
    
    // Сохраняем в локальное хранилище
    saveToLocalStorage();
    
    // Обновляем UI
    updateAdvertisementsList();
  }
}
```

### **2. Очистка старых данных:**
```javascript
function cleanupOldData() {
  const now = Date.now();
  const maxAge = 24 * 60 * 60 * 1000; // 24 часа
  
  Object.keys(neighborAds).forEach(deviceId => {
    if (now - neighborAds[deviceId].lastSeen > maxAge) {
      delete neighborAds[deviceId];
    }
  });
  
  saveToLocalStorage();
}
```

### **3. Геофильтрация:**
```javascript
function getNearbyAds(maxDistance = 500) {
  return Object.values(neighborAds)
    .filter(neighbor => neighbor.distance <= maxDistance)
    .flatMap(neighbor => 
      neighbor.ads
        .filter(ad => ad.isActive)
        .map(ad => ({
          ...ad,
          author: neighbor.user,
          deviceId: neighbor.deviceId,
          distance: neighbor.distance,
          signalStrength: neighbor.signalStrength
        }))
    )
    .sort((a, b) => a.signalStrength - b.signalStrength); // Ближайшие сначала
}
```

## 💬 **Система чатов**

### **P2P сообщения через BLE:**
```javascript
// Отправка сообщения
async function sendMessage(targetDeviceId, message) {
  const messageData = {
    type: "chat_message",
    targetDevice: targetDeviceId,
    message: {
      id: generateUUID(),
      text: message,
      sender: "me",
      timestamp: Date.now(),
      status: "sending"
    }
  };
  
  // Ищем устройство и отправляем
  const targetDevice = await findDevice(targetDeviceId);
  await sendBLEData(targetDevice, messageData);
  
  // Сохраняем в локальную историю
  saveMessage(targetDeviceId, messageData.message);
}

// Получение сообщения
function handleReceivedMessage(deviceId, messageData) {
  // Сохраняем в чат
  saveMessage(deviceId, {
    ...messageData.message,
    sender: "other"
  });
  
  // Отправляем подтверждение о доставке
  sendDeliveryConfirmation(deviceId, messageData.message.id);
}
```

## 🔐 **Безопасность и приватность**

### **Шифрование данных:**
```javascript
// Шифрование чувствительных данных
function encryptData(data) {
  const key = generateDeviceKey(); // Уникальный ключ устройства
  return CryptoJS.AES.encrypt(JSON.stringify(data), key).toString();
}

// Расшифровка
function decryptData(encryptedData, key) {
  const bytes = CryptoJS.AES.decrypt(encryptedData, key);
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
}
```

### **Анонимность:**
- **Псевдонимы** вместо реальных имен
- **Геолокация** только с точностью до 50-100 метров
- **Временные ID** устройств (ротация каждые 24 часа)
- **Опциональные данные** - пользователь решает что раскрывать

## 📈 **Масштабирование**

### **Mesh сеть:**
```javascript
// Реле сообщений (каждый может быть ретранслятором)
function relayMessage(originalDevice, targetDevice, message) {
  if (canReachDevice(targetDevice)) {
    // Передаем сообщение напрямую
    sendDirectMessage(targetDevice, message);
  } else {
    // Ищем промежуточные устройства
    const relayDevices = findRelayDevices(targetDevice);
    relayDevices.forEach(relay => {
      sendRelayMessage(relay, targetDevice, message);
    });
  }
}
```

### **Кластеризация по районам:**
```javascript
// Группировка устройств по районам
function clusterByDistrict(devices) {
  const districts = {};
  
  devices.forEach(device => {
    const district = getDistrict(device.location);
    if (!districts[district]) {
      districts[district] = [];
    }
    districts[district].push(device);
  });
  
  return districts;
}
```

## 🚀 **Преимущества архитектуры:**

### **✅ Полная децентрализация:**
- Нет единой точки отказа
- Нет серверных затрат
- Работает без интернета

### **✅ Приватность:**
- Данные не покидают локальную сеть
- Нет централизованного сбора данных
- Пользователь контролирует свои данные

### **✅ Масштабируемость:**
- Чем больше пользователей, тем лучше работает сеть
- Mesh сеть самоорганизуется
- Автоматическая балансировка нагрузки

### **✅ Отказоустойчивость:**
- Если один узел отключился, сеть продолжает работать
- Данные реплицируются между устройствами
- Автоматическое восстановление соединений

## 🔧 **Технические детали:**

### **BLE протокол:**
- **Service UUID**: `12345678-1234-1234-1234-123456789ABC`
- **Characteristic UUID**: `87654321-4321-4321-4321-CBA987654321`
- **Advertising Interval**: 30 секунд
- **Scan Interval**: 5 секунд
- **Connection Timeout**: 10 секунд

### **Форматы данных:**
- **JSON** для структурированных данных
- **Base64** для изображений
- **Compression** для больших сообщений
- **Chunking** для больших файлов

---

**Эта архитектура обеспечивает полностью автономную работу приложения без внешних серверов!** 🏠📱
