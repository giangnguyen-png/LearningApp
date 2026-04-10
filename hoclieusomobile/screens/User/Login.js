import { useState, useContext } from "react";
import { View, ScrollView, Image, TouchableOpacity, KeyboardAvoidingView, Platform } from "react-native";
import { Text, TextInput, Button, HelperText } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Apis, { endpoints } from "../../utils/Apis";
import { MyDispatchContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";

const Login = ({ navigation }) => {
    const dispatch = useContext(MyDispatchContext);
    
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async () => {
        if (!username.trim() || !password.trim()) {
            setError("Vui lòng nhập đầy đủ thông tin!");
            return;
        }

        setLoading(true);
        setError("");

        try {
       
            const tokenRes = await Apis.post(endpoints['login'], {
                username: username,
                password: password
            });

            const token = tokenRes.data.access; 
            await AsyncStorage.setItem('token', token);
            await AsyncStorage.setItem('refresh_token', tokenRes.data.refresh);

         
            const userRes = await Apis.get(endpoints['current_user'], {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            await AsyncStorage.setItem('user', JSON.stringify(userRes.data));
            
            dispatch({ type: 'login', payload: userRes.data });

        } catch (e) {
            console.log("Login error:", e);
            console.log("Error response:", e.response?.data);
            if (e.response?.data?.detail) {
                setError(e.response.data.detail);
            } else if (e.response?.status === 401) {
                setError("Tên đăng nhập hoặc mật khẩu không đúng!");
            } else {
                setError("Lỗi kết nối. Vui lòng thử lại!");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView 
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView 
                contentContainerStyle={[MyStyles.container, { 
                    flexGrow: 1, 
                    justifyContent: 'center',
                    padding: 20,
                    backgroundColor: '#fff'
                }]}
                keyboardShouldPersistTaps="handled"
            >
                {/* Logo */}
                <View style={{ alignItems: 'center', marginBottom: 40 }}>
                    <View style={{
                        width: 100,
                        height: 100,
                        borderRadius: 50,
                        backgroundColor: '#e3f2fd',
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginBottom: 15,
                    }}>
                        <Text style={{ fontSize: 40 }}>📚</Text>
                    </View>
                    <Text style={{ fontSize: 26, fontWeight: 'bold', color: '#1976d2' }}>
                        Học Liệu Số
                    </Text>
                    <Text style={{ color: '#666', marginTop: 5 }}>
                        Hệ thống quản lý học liệu trực tuyến
                    </Text>
                </View>

                {/* Form */}
                <View style={{ marginBottom: 20 }}>
                    <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' }}>
                        Đăng nhập
                    </Text>

                    <TextInput
                        label="Tên đăng nhập"
                        value={username}
                        onChangeText={setUsername}
                        mode="outlined"
                        left={<TextInput.Icon icon="account" />}
                        style={{ marginBottom: 12, backgroundColor: '#fff' }}
                        autoCapitalize="none"
                    />

                    <TextInput
                        label="Mật khẩu"
                        value={password}
                        onChangeText={setPassword}
                        mode="outlined"
                        secureTextEntry={!showPassword}
                        left={<TextInput.Icon icon="lock" />}
                        right={
                            <TextInput.Icon 
                                icon={showPassword ? "eye-off" : "eye"} 
                                onPress={() => setShowPassword(!showPassword)}
                            />
                        }
                        style={{ marginBottom: 8, backgroundColor: '#fff' }}
                    />

                    {error ? (
                        <HelperText type="error" visible={true}>
                            {error}
                        </HelperText>
                    ) : null}

                    <Button
                        mode="contained"
                        onPress={handleLogin}
                        loading={loading}
                        disabled={loading}
                        style={{ marginTop: 15, borderRadius: 8, paddingVertical: 5 }}
                        buttonColor="#1976d2"
                    >
                        Đăng nhập
                    </Button>
                </View>

                {/* Đăng ký */}
                <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
                    <Text style={{ color: '#666' }}>Chưa có tài khoản? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text style={{ color: '#1976d2', fontWeight: 'bold' }}>
                            Đăng ký ngay
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default Login;
