import { useState, useEffect, useCallback, useContext } from "react";
import { View, ScrollView, RefreshControl, TouchableOpacity } from "react-native";
import { Text, ActivityIndicator, Icon, IconButton } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApis, endpoints } from "../../utils/Apis";
import { MyUserContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";

const Notifications = ({ navigation }) => {
    const user = useContext(MyUserContext);
    
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadNotifications = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            const res = await authApis(token).get(endpoints['my_notifications']);
            setNotifications(res.data.results || res.data);
        } catch (e) {
            console.log("Load notifications error:", e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (user) loadNotifications();
        else setLoading(false);
    }, [user]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadNotifications();
    }, []);

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'course': return { icon: 'school', color: '#1976d2' };
            case 'quiz': return { icon: 'clipboard-text', color: '#7b1fa2' };
            case 'payment': return { icon: 'credit-card', color: '#388e3c' };
            case 'comment': return { icon: 'comment', color: '#f57c00' };
            case 'system': return { icon: 'cog', color: '#666' };
            default: return { icon: 'bell', color: '#1976d2' };
        }
    };

    const formatTime = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now - date;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 60) return `${minutes} phút trước`;
        if (hours < 24) return `${hours} giờ trước`;
        if (days < 7) return `${days} ngày trước`;
        return date.toLocaleDateString('vi-VN');
    };

    if (loading) {
        return (
            <View style={[MyStyles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#1976d2" />
            </View>
        );
    }

    return (
        <SafeAreaView style={MyStyles.container}>
 
            <View style={{
                backgroundColor: '#1976d2',
                padding: 15,
                flexDirection: 'row',
                alignItems: 'center',
            }}>
                <IconButton
                    icon="arrow-left"
                    iconColor="#fff"
                    size={24}
                    onPress={() => navigation.goBack()}
                />
                <Text style={{ flex: 1, color: '#fff', fontSize: 18, fontWeight: 'bold' }}>
                    Thông báo
                </Text>
            </View>

            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={{ flexGrow: 1 }}
            >
                {notifications.length === 0 ? (
                    <View style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: 40,
                    }}>
                        <Icon source="bell-off-outline" size={60} color="#ccc" />
                        <Text style={{ color: '#999', marginTop: 15, textAlign: 'center' }}>
                            Bạn chưa có thông báo nào
                        </Text>
                    </View>
                ) : (
                    notifications.map((notification) => {
                        const { icon, color } = getNotificationIcon(notification.type);
                        
                        return (
                            <TouchableOpacity
                                key={notification.id}
                                style={{
                                    backgroundColor: notification.is_read ? '#fff' : '#e3f2fd',
                                    padding: 15,
                                    borderBottomWidth: 1,
                                    borderBottomColor: '#f0f0f0',
                                    flexDirection: 'row',
                                }}
                            >
                                <View style={{
                                    width: 45,
                                    height: 45,
                                    borderRadius: 22.5,
                                    backgroundColor: `${color}15`,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}>
                                    <Icon source={icon} size={24} color={color} />
                                </View>
                                
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={{ 
                                        fontWeight: notification.is_read ? 'normal' : '600',
                                        color: '#333',
                                        fontSize: 15,
                                    }}>
                                        {notification.title}
                                    </Text>
                                    
                                    {notification.message && (
                                        <Text style={{ color: '#666', marginTop: 4 }} numberOfLines={3}>
                                            {notification.message}
                                        </Text>
                                    )}
                                    
                                    <Text style={{ color: '#999', fontSize: 12, marginTop: 6 }}>
                                        {formatTime(notification.created_date)}
                                    </Text>
                                </View>

                                {!notification.is_read && (
                                    <View style={{
                                        width: 10,
                                        height: 10,
                                        borderRadius: 5,
                                        backgroundColor: '#1976d2',
                                        marginTop: 5,
                                    }} />
                                )}
                            </TouchableOpacity>
                        );
                    })
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default Notifications;
