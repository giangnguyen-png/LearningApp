import { useState } from "react";
import { View, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Image, Alert } from "react-native";
import { Text, TextInput, Button, HelperText } from "react-native-paper";
import * as ImagePicker from 'expo-image-picker';
import Apis, { endpoints } from "../../utils/Apis";
import MyStyles from "../../styles/MyStyles";

const Register = ({ navigation }) => {
    const [user, setUser] = useState({
        first_name: "",
        last_name: "",
        username: "",
        email: "",
        password: "",
        confirm_password: "",
    });
    const [avatar, setAvatar] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);

    const updateField = (field, value) => {
        setUser(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: null }));
        }
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        
        if (status !== 'granted') {
            Alert.alert('Thông báo', 'Cần cấp quyền truy cập thư viện ảnh!');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setAvatar(result.assets[0]);
        }
    };

    const validate = () => {
        const newErrors = {};
        
        if (!user.first_name.trim()) newErrors.first_name = "Vui lòng nhập họ";
        if (!user.last_name.trim()) newErrors.last_name = "Vui lòng nhập tên";
        if (!user.username.trim()) newErrors.username = "Vui lòng nhập tên đăng nhập";
        if (!user.email.trim()) newErrors.email = "Vui lòng nhập email";
        else if (!/\S+@\S+\.\S+/.test(user.email)) newErrors.email = "Email không hợp lệ";
        if (!user.password) newErrors.password = "Vui lòng nhập mật khẩu";
        else if (user.password.length < 6) newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
        if (user.password !== user.confirm_password) newErrors.confirm_password = "Mật khẩu xác nhận không khớp";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        if (!validate()) return;

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('first_name', user.first_name);
            formData.append('last_name', user.last_name);
            formData.append('username', user.username);
            formData.append('email', user.email);
            formData.append('password', user.password);
            formData.append('role', 'student'); 

            if (avatar) {
                formData.append('avatar', {
                    uri: avatar.uri,
                    name: 'avatar.jpg',
                    type: 'image/jpeg',
                });
            }

            await Apis.post(endpoints['register'], formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            Alert.alert(
                'Thành công', 
                'Đăng ký tài khoản thành công! Vui lòng đăng nhập.',
                [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
            );

        } catch (e) {
            console.log("Register error:", e);
            if (e.response?.data) {
                const serverErrors = e.response.data;
                const newErrors = {};
                if (serverErrors.username) newErrors.username = serverErrors.username[0];
                if (serverErrors.email) newErrors.email = serverErrors.email[0];
                setErrors(newErrors);
                
                if (Object.keys(newErrors).length === 0) {
                    Alert.alert('Lỗi', 'Đăng ký thất bại. Vui lòng thử lại!');
                }
            } else {
                Alert.alert('Lỗi', 'Lỗi kết nối. Vui lòng thử lại!');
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
                contentContainerStyle={{ 
                    flexGrow: 1, 
                    padding: 20,
                    backgroundColor: '#fff'
                }}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={{ fontSize: 26, fontWeight: 'bold', marginTop: 40, marginBottom: 10 }}>
                    Đăng ký tài khoản
                </Text>
                <Text style={{ color: '#666', marginBottom: 25 }}>
                    Tạo tài khoản mới để truy cập hệ thống
                </Text>

               
                <TouchableOpacity onPress={pickImage} style={{ alignItems: 'center', marginBottom: 20 }}>
                    {avatar ? (
                        <Image 
                            source={{ uri: avatar.uri }} 
                            style={{ width: 100, height: 100, borderRadius: 50 }} 
                        />
                    ) : (
                        <View style={{
                            width: 100,
                            height: 100,
                            borderRadius: 50,
                            backgroundColor: '#e3f2fd',
                            justifyContent: 'center',
                            alignItems: 'center',
                            borderWidth: 2,
                            borderColor: '#1976d2',
                            borderStyle: 'dashed',
                        }}>
                            <Text style={{ fontSize: 30 }}>📷</Text>
                        </View>
                    )}
                    <Text style={{ color: '#1976d2', marginTop: 8 }}>Chọn ảnh đại diện</Text>
                </TouchableOpacity>

               
                <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                        <TextInput
                            label="Họ"
                            value={user.first_name}
                            onChangeText={(v) => updateField('first_name', v)}
                            mode="outlined"
                            style={{ backgroundColor: '#fff' }}
                            error={!!errors.first_name}
                        />
                        <HelperText type="error" visible={!!errors.first_name}>
                            {errors.first_name}
                        </HelperText>
                    </View>
                    <View style={{ flex: 1 }}>
                        <TextInput
                            label="Tên"
                            value={user.last_name}
                            onChangeText={(v) => updateField('last_name', v)}
                            mode="outlined"
                            style={{ backgroundColor: '#fff' }}
                            error={!!errors.last_name}
                        />
                        <HelperText type="error" visible={!!errors.last_name}>
                            {errors.last_name}
                        </HelperText>
                    </View>
                </View>

                <TextInput
                    label="Tên đăng nhập"
                    value={user.username}
                    onChangeText={(v) => updateField('username', v)}
                    mode="outlined"
                    left={<TextInput.Icon icon="account" />}
                    style={{ backgroundColor: '#fff' }}
                    autoCapitalize="none"
                    error={!!errors.username}
                />
                <HelperText type="error" visible={!!errors.username}>
                    {errors.username}
                </HelperText>

                <TextInput
                    label="Email"
                    value={user.email}
                    onChangeText={(v) => updateField('email', v)}
                    mode="outlined"
                    left={<TextInput.Icon icon="email" />}
                    style={{ backgroundColor: '#fff' }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    error={!!errors.email}
                />
                <HelperText type="error" visible={!!errors.email}>
                    {errors.email}
                </HelperText>

                <TextInput
                    label="Mật khẩu"
                    value={user.password}
                    onChangeText={(v) => updateField('password', v)}
                    mode="outlined"
                    secureTextEntry={!showPassword}
                    left={<TextInput.Icon icon="lock" />}
                    right={
                        <TextInput.Icon 
                            icon={showPassword ? "eye-off" : "eye"} 
                            onPress={() => setShowPassword(!showPassword)}
                        />
                    }
                    style={{ backgroundColor: '#fff' }}
                    error={!!errors.password}
                />
                <HelperText type="error" visible={!!errors.password}>
                    {errors.password}
                </HelperText>

                <TextInput
                    label="Xác nhận mật khẩu"
                    value={user.confirm_password}
                    onChangeText={(v) => updateField('confirm_password', v)}
                    mode="outlined"
                    secureTextEntry={!showPassword}
                    left={<TextInput.Icon icon="lock-check" />}
                    style={{ backgroundColor: '#fff' }}
                    error={!!errors.confirm_password}
                />
                <HelperText type="error" visible={!!errors.confirm_password}>
                    {errors.confirm_password}
                </HelperText>

                <Button
                    mode="contained"
                    onPress={handleRegister}
                    loading={loading}
                    disabled={loading}
                    style={{ marginTop: 10, borderRadius: 8, paddingVertical: 5 }}
                    buttonColor="#1976d2"
                >
                    Đăng ký
                </Button>

               
                <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 25, marginBottom: 30 }}>
                    <Text style={{ color: '#666' }}>Đã có tài khoản? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                        <Text style={{ color: '#1976d2', fontWeight: 'bold' }}>
                            Đăng nhập
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default Register;
