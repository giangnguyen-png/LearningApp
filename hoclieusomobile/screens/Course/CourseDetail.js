import { useState, useEffect, useContext } from "react";
import { View, ScrollView, TouchableOpacity, Image, Alert } from "react-native";
import { Text, ActivityIndicator, Icon, IconButton, Button, Chip, Divider, Avatar } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Apis, { endpoints, authApis } from "../../utils/Apis";
import { MyUserContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";

const CourseDetail = ({ navigation, route }) => {
    const { course } = route.params;
    const user = useContext(MyUserContext);

    const isFromMyCourses = course.enrollment_progress !== undefined;
    
    const [courseDetail, setCourseDetail] = useState(course);
    const [lessons, setLessons] = useState([]);
    const [ratings, setRatings] = useState([]);
    const [enrolled, setEnrolled] = useState(isFromMyCourses);
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(false);
    const [tab, setTab] = useState("lessons"); 

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [detailRes, lessonsRes, ratingsRes] = await Promise.all([
                Apis.get(endpoints['course_detail'](course.id)),
                Apis.get(endpoints['course_lessons'](course.id)),
                Apis.get(endpoints['course_ratings'](course.id)),
            ]);
            setCourseDetail(detailRes.data);
            setLessons(lessonsRes.data.results || lessonsRes.data);
            setRatings(ratingsRes.data.results || ratingsRes.data);
    
            if (!isFromMyCourses) {
                setEnrolled(detailRes.data.is_enrolled || false);
            }
        } catch (e) {
            console.log("Load course error:", e);
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async () => {
        if (!user) {
            Alert.alert('Thông báo', 'Vui lòng đăng nhập để đăng ký khóa học!');
            return;
        }

        if (!courseDetail.is_free && courseDetail.price > 0) {
            Alert.alert(
                'Xác nhận', 
                `Bạn có muốn đăng ký khóa học với giá ${Number(courseDetail.price || 0).toLocaleString('vi-VN')}đ?`,
                [
                    { text: 'Hủy', style: 'cancel' },
                    { text: 'Đăng ký', onPress: () => processEnroll() },
                ]
            );
        } else {
            processEnroll();
        }
    };

    const processEnroll = async () => {
        setEnrolling(true);
        try {
            const token = await AsyncStorage.getItem('token');
            await authApis(token).post(endpoints['course_enroll'](course.id));
            setEnrolled(true);
            Alert.alert('Thành công', 'Đăng ký khóa học thành công!');
        } catch (e) {
            console.log("Enroll error:", e);
            if (e.response?.data?.error) {
                Alert.alert('Lỗi', e.response.data.error);
            } else {
                Alert.alert('Lỗi', 'Không thể đăng ký khóa học!');
            }
        } finally {
            setEnrolling(false);
        }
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
            {/* Header */}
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
                <Text style={{ flex: 1, color: '#fff', fontSize: 18, fontWeight: 'bold' }} numberOfLines={1}>
                    Chi tiết khóa học
                </Text>
            </View>

            <ScrollView>

                {courseDetail.image ? (
                    <Image
                        source={{ uri: courseDetail.image }}
                        style={{ width: '100%', height: 200 }}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={{
                        width: '100%',
                        height: 200,
                        backgroundColor: '#e3f2fd',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}>
                        <Icon source="school" size={80} color="#1976d2" />
                    </View>
                )}


                <View style={{ backgroundColor: '#fff', padding: 15 }}>
                    <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#333' }}>
                        {courseDetail.title}
                    </Text>

                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                        <Icon source="account" size={18} color="#666" />
                        <Text style={{ marginLeft: 8, color: '#666' }}>
                            {courseDetail.instructor_name || 'N/A'}
                        </Text>
                    </View>

                    
                    <View style={{ flexDirection: 'row', marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#f0f0f0' }}>
                        <View style={{ flex: 1, alignItems: 'center' }}>
                            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1976d2' }}>
                                {lessons.length}
                            </Text>
                            <Text style={{ color: '#666', marginTop: 4 }}>Bài học</Text>
                        </View>
                        <View style={{ flex: 1, alignItems: 'center' }}>
                            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1976d2' }}>
                                {courseDetail.enrollments_count || 0}
                            </Text>
                            <Text style={{ color: '#666', marginTop: 4 }}>Học viên</Text>
                        </View>
                        <View style={{ flex: 1, alignItems: 'center' }}>
                            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1976d2' }}>
                                {courseDetail.quizzes_count || 0}
                            </Text>
                            <Text style={{ color: '#666', marginTop: 4 }}>Bài kiểm tra</Text>
                        </View>
                    </View>

       
                    <View style={{ marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#f0f0f0' }}>
                        {enrolled ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <View style={{ flex: 1 }}>
                                    <Chip 
                                        icon="check-circle"
                                        style={{ backgroundColor: '#e8f5e9', alignSelf: 'flex-start' }}
                                        textStyle={{ color: '#388e3c' }}
                                    >
                                        Đã đăng ký
                                    </Chip>
                                </View>
                                <Button
                                    mode="contained"
                                    onPress={() => {
                                        if (lessons.length > 0) {
                                            navigation.navigate('LessonDetail', { lesson: lessons[0] });
                                        } else {
                                            Alert.alert('Thông báo', 'Khóa học chưa có bài học nào!');
                                        }
                                    }}
                                    buttonColor="#388e3c"
                                    style={{ borderRadius: 8 }}
                                    icon="play"
                                >
                                    Học ngay
                                </Button>
                            </View>
                        ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <View style={{ flex: 1 }}>
                                    {courseDetail.is_free ? (
                                        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#388e3c' }}>
                                            Miễn phí
                                        </Text>
                                    ) : (
                                        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1976d2' }}>
                                            {Number(courseDetail.price || 0).toLocaleString('vi-VN')}đ
                                        </Text>
                                    )}
                                </View>
                                <Button
                                    mode="contained"
                                    onPress={handleEnroll}
                                    loading={enrolling}
                                    disabled={enrolling}
                                    buttonColor="#1976d2"
                                    style={{ borderRadius: 8 }}
                                >
                                    Đăng ký ngay
                                </Button>
                            </View>
                        )}
                    </View>
                </View>

     
                {courseDetail.description && (
                    <View style={{ backgroundColor: '#fff', padding: 15, marginTop: 10 }}>
                        <Text style={{ fontWeight: '600', color: '#333', marginBottom: 10 }}>
                            Mô tả khóa học
                        </Text>
                        <Text style={{ color: '#666', lineHeight: 22 }}>
                            {courseDetail.description}
                        </Text>
                    </View>
                )}

         
                <View style={{ 
                    flexDirection: 'row', 
                    backgroundColor: '#fff', 
                    marginTop: 10,
                    borderBottomWidth: 1,
                    borderBottomColor: '#f0f0f0',
                }}>
                    <TouchableOpacity 
                        onPress={() => setTab("lessons")}
                        style={{ 
                            flex: 1, 
                            paddingVertical: 15, 
                            alignItems: 'center',
                            borderBottomWidth: 2,
                            borderBottomColor: tab === "lessons" ? '#1976d2' : 'transparent',
                        }}
                    >
                        <Text style={{ color: tab === "lessons" ? '#1976d2' : '#666', fontWeight: '600' }}>
                            Bài học ({lessons.length})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={() => setTab("ratings")}
                        style={{ 
                            flex: 1, 
                            paddingVertical: 15, 
                            alignItems: 'center',
                            borderBottomWidth: 2,
                            borderBottomColor: tab === "ratings" ? '#1976d2' : 'transparent',
                        }}
                    >
                        <Text style={{ color: tab === "ratings" ? '#1976d2' : '#666', fontWeight: '600' }}>
                            Đánh giá ({ratings.length})
                        </Text>
                    </TouchableOpacity>
                </View>

             
                <View style={{ backgroundColor: '#fff', padding: 15 }}>
                    {tab === "lessons" ? (
                        lessons.length === 0 ? (
                            <View style={{ padding: 20, alignItems: 'center' }}>
                                <Icon source="book-open-outline" size={50} color="#ccc" />
                                <Text style={{ color: '#999', marginTop: 10 }}>Chưa có bài học</Text>
                            </View>
                        ) : (
                            lessons.map((lesson, index) => (
                                <TouchableOpacity
                                    key={lesson.id}
                                    onPress={() => {
                                        if (enrolled) {
                                            navigation.navigate('LessonDetail', { lesson });
                                        } else {
                                            Alert.alert('Thông báo', 'Vui lòng đăng ký khóa học để xem bài học!');
                                        }
                                    }}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        paddingVertical: 12,
                                        borderBottomWidth: index < lessons.length - 1 ? 1 : 0,
                                        borderBottomColor: '#f5f5f5',
                                    }}
                                >
                                    <View style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 18,
                                        backgroundColor: enrolled ? '#e3f2fd' : '#f5f5f5',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }}>
                                        <Text style={{ fontWeight: 'bold', color: enrolled ? '#1976d2' : '#999' }}>
                                            {index + 1}
                                        </Text>
                                    </View>
                                    <View style={{ flex: 1, marginLeft: 12 }}>
                                        <Text style={{ fontWeight: '500', color: '#333' }} numberOfLines={2}>
                                            {lesson.title}
                                        </Text>
                                    </View>
                                    <Icon 
                                        source={enrolled ? "play-circle" : "lock"} 
                                        size={24} 
                                        color={enrolled ? '#1976d2' : '#ccc'} 
                                    />
                                </TouchableOpacity>
                            ))
                        )
                    ) : (
                        ratings.length === 0 ? (
                            <View style={{ padding: 20, alignItems: 'center' }}>
                                <Icon source="star-outline" size={50} color="#ccc" />
                                <Text style={{ color: '#999', marginTop: 10 }}>Chưa có đánh giá</Text>
                            </View>
                        ) : (
                            ratings.map((rating) => (
                                <View key={rating.id} style={{
                                    paddingVertical: 12,
                                    borderBottomWidth: 1,
                                    borderBottomColor: '#f5f5f5',
                                }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Avatar.Text 
                                            size={36} 
                                            label={rating.user_name?.charAt(0)?.toUpperCase() || 'U'} 
                                            style={{ backgroundColor: '#e3f2fd' }}
                                            labelStyle={{ color: '#1976d2' }}
                                        />
                                        <View style={{ flex: 1, marginLeft: 10 }}>
                                            <Text style={{ fontWeight: '600', color: '#333' }}>
                                                {rating.user_name || 'Ẩn danh'}
                                            </Text>
                                            <View style={{ flexDirection: 'row', marginTop: 2 }}>
                                                {[1,2,3,4,5].map((star) => (
                                                    <Icon 
                                                        key={star}
                                                        source={star <= rating.rating ? "star" : "star-outline"}
                                                        size={14} 
                                                        color="#ffc107" 
                                                    />
                                                ))}
                                            </View>
                                        </View>
                                    </View>
                                    {rating.comment && (
                                        <Text style={{ color: '#666', marginTop: 8 }}>
                                            {rating.comment}
                                        </Text>
                                    )}
                                </View>
                            ))
                        )
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default CourseDetail;
