import { useState, useEffect, useContext, useCallback } from "react";
import { View, ScrollView, TouchableOpacity, Image, Alert, RefreshControl } from "react-native";
import { Text, ActivityIndicator, Icon, IconButton, Button, Avatar, Divider } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Apis, { endpoints, authApis } from "../../utils/Apis";
import { MyUserContext, MyDispatchContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";

const Profile = ({ navigation }) => {
    const user = useContext(MyUserContext);
    const dispatch = useContext(MyDispatchContext);
    
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState({
        enrollments: 0,
        quizzes_completed: 0,
        comments: 0,
    });

    const loadStats = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            const res = await authApis(token).get(endpoints['current_user']);
       
            if (res.data.stats) {
                setStats(res.data.stats);
            }
        } catch (e) {
            console.log("Load stats error:", e);
        } finally {
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (user) loadStats();
    }, [user]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadStats();
    }, []);

    const handleLogout = () => {
        Alert.alert(
            'Xác nhận',
            'Bạn có chắc muốn đăng xuất?',
            [
                { text: 'Hủy', style: 'cancel' },
                { 
                    text: 'Đăng xuất', 
                    style: 'destructive',
                    onPress: async () => {
                        await AsyncStorage.removeItem('token');
                        await AsyncStorage.removeItem('user');
                        dispatch({ type: 'logout' });
                    }
                },
            ]
        );
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'admin': return 'Quản trị viên';
            case 'giang_vien': return 'Giảng viên';
            case 'sinh_vien': return 'Sinh viên';
            default: return 'Người dùng';
        }
    };

    const menuItems = [
        {
            icon: 'school',
            label: 'Khóa học của tôi',
            onPress: () => navigation.navigate('Khóa học'),
            color: '#1976d2',
        },
        {
            icon: 'bell',
            label: 'Thông báo',
            onPress: () => navigation.navigate('Notifications'),
            color: '#f57c00',
            badge: 0,
        },
        {
            icon: 'history',
            label: 'Lịch sử kiểm tra',
            onPress: () => Alert.alert('Thông báo', 'Tính năng đang phát triển'),
            color: '#7b1fa2',
        },
        {
            icon: 'credit-card',
            label: 'Lịch sử thanh toán',
            onPress: () => Alert.alert('Thông báo', 'Tính năng đang phát triển'),
            color: '#388e3c',
        },
        {
            icon: 'cog',
            label: 'Cài đặt',
            onPress: () => Alert.alert('Thông báo', 'Tính năng đang phát triển'),
            color: '#666',
        },
        {
            icon: 'help-circle',
            label: 'Trợ giúp',
            onPress: () => Alert.alert('Thông báo', 'Tính năng đang phát triển'),
            color: '#0097a7',
        },
    ];

    if (!user) {
        return (
            <SafeAreaView style={[MyStyles.container, { justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
                <Icon source="account-circle-outline" size={80} color="#ccc" />
                <Text style={{ fontSize: 18, color: '#666', marginTop: 15 }}>
                    Bạn chưa đăng nhập
                </Text>
                <Button
                    mode="contained"
                    onPress={() => navigation.navigate('Login')}
                    style={{ marginTop: 20, borderRadius: 8 }}
                    buttonColor="#1976d2"
                >
                    Đăng nhập ngay
                </Button>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={MyStyles.container}>
            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                
                <View style={{
                    backgroundColor: '#1976d2',
                    padding: 25,
                    alignItems: 'center',
                }}>
                    {user.avatar ? (
                        <Image
                            source={{ uri: user.avatar }}
                            style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#fff' }}
                        />
                    ) : (
                        <Avatar.Text 
                            size={100} 
                            label={`${user.first_name?.charAt(0) || ''}${user.last_name?.charAt(0) || 'U'}`}
                            style={{ backgroundColor: '#fff' }}
                            labelStyle={{ color: '#1976d2', fontSize: 36 }}
                        />
                    )}
                    
                    <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold', marginTop: 15 }}>
                        {user.first_name} {user.last_name}
                    </Text>
                    
                    <Text style={{ color: 'rgba(255,255,255,0.8)', marginTop: 5 }}>
                        @{user.username}
                    </Text>

                    <View style={{
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        borderRadius: 20,
                        paddingHorizontal: 15,
                        paddingVertical: 5,
                        marginTop: 10,
                    }}>
                        <Text style={{ color: '#fff' }}>
                            {getRoleLabel(user.role)}
                        </Text>
                    </View>
                </View>

             
                <View style={{
                    backgroundColor: '#fff',
                    flexDirection: 'row',
                    padding: 20,
                    borderBottomWidth: 1,
                    borderBottomColor: '#f0f0f0',
                }}>
                    <View style={{ flex: 1, alignItems: 'center' }}>
                        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1976d2' }}>
                            {stats.enrollments}
                        </Text>
                        <Text style={{ color: '#666', marginTop: 4 }}>Khóa học</Text>
                    </View>
                    <View style={{ width: 1, backgroundColor: '#f0f0f0' }} />
                    <View style={{ flex: 1, alignItems: 'center' }}>
                        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1976d2' }}>
                            {stats.quizzes_completed}
                        </Text>
                        <Text style={{ color: '#666', marginTop: 4 }}>Bài kiểm tra</Text>
                    </View>
                    <View style={{ width: 1, backgroundColor: '#f0f0f0' }} />
                    <View style={{ flex: 1, alignItems: 'center' }}>
                        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1976d2' }}>
                            {stats.comments}
                        </Text>
                        <Text style={{ color: '#666', marginTop: 4 }}>Bình luận</Text>
                    </View>
                </View>

              
                <View style={{ backgroundColor: '#fff', padding: 15, marginTop: 10 }}>
                    <Text style={{ fontWeight: '600', color: '#333', marginBottom: 10 }}>
                        Thông tin cá nhân
                    </Text>
                    
                    <InfoRow icon="email" label="Email" value={user.email || 'Chưa cập nhật'} />
                    <InfoRow 
                        icon="calendar" 
                        label="Ngày tham gia" 
                        value={user.date_joined ? new Date(user.date_joined).toLocaleDateString('vi-VN') : 'N/A'} 
                    />
                </View>

        
                <View style={{ backgroundColor: '#fff', marginTop: 10 }}>
                    {menuItems.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={item.onPress}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                padding: 15,
                                borderBottomWidth: index < menuItems.length - 1 ? 1 : 0,
                                borderBottomColor: '#f5f5f5',
                            }}
                        >
                            <View style={{
                                width: 40,
                                height: 40,
                                borderRadius: 20,
                                backgroundColor: `${item.color}15`,
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}>
                                <Icon source={item.icon} size={22} color={item.color} />
                            </View>
                            <Text style={{ flex: 1, marginLeft: 12, fontSize: 15, color: '#333' }}>
                                {item.label}
                            </Text>
                            {item.badge > 0 && (
                                <View style={{
                                    backgroundColor: '#d32f2f',
                                    borderRadius: 10,
                                    paddingHorizontal: 8,
                                    paddingVertical: 2,
                                    marginRight: 8,
                                }}>
                                    <Text style={{ color: '#fff', fontSize: 12 }}>{item.badge}</Text>
                                </View>
                            )}
                            <Icon source="chevron-right" size={24} color="#ccc" />
                        </TouchableOpacity>
                    ))}
                </View>

             
                <View style={{ padding: 20 }}>
                    <Button
                        mode="outlined"
                        onPress={handleLogout}
                        icon="logout"
                        textColor="#d32f2f"
                        style={{ borderColor: '#d32f2f', borderRadius: 8 }}
                        contentStyle={{ paddingVertical: 8 }}
                    >
                        Đăng xuất
                    </Button>
                </View>

      
                <Text style={{ textAlign: 'center', color: '#999', marginBottom: 20 }}>
                    Phiên bản 1.0.0
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
};


const InfoRow = ({ icon, label, value }) => (
    <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f5f5f5',
    }}>
        <Icon source={icon} size={20} color="#666" />
        <Text style={{ marginLeft: 10, color: '#666', width: 100 }}>{label}</Text>
        <Text style={{ flex: 1, color: '#333' }}>{value}</Text>
    </View>
);

export default Profile;
