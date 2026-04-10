import { useState, useEffect, useCallback, useContext } from "react";
import { View, ScrollView, RefreshControl, TouchableOpacity, Image } from "react-native";
import { Text, Searchbar, ActivityIndicator, Icon, Chip, SegmentedButtons } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Apis, { endpoints, authApis } from "../../utils/Apis";
import { MyUserContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";

const Courses = ({ navigation }) => {
    const user = useContext(MyUserContext);

    const [courses, setCourses] = useState([]);
    const [myCourses, setMyCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [tab, setTab] = useState("all"); // all, my
    const [error, setError] = useState(null);

    const loadData = async () => {
        try {
            setError(null);
            const res = await Apis.get(endpoints['courses']);
            const coursesData = res.data.results || res.data;

            setCourses(coursesData);


            if (user) {
                try {
                    const token = await AsyncStorage.getItem('token');
                    const myRes = await authApis(token).get(endpoints['my_courses']);
                    setMyCourses(myRes.data.results || myRes.data);
                } catch (e) {
                    console.log("Load my courses error:", e);
                }
            }
        } catch (e) {
            console.log("Load courses error:", e);
            setError(e.message || "Không thể kết nối đến server");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery.trim()) {
                handleSearch(searchQuery);
            } else {
                loadData();
            }
        }, 1000);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadData();
    }, []);

    const handleSearch = async (query) => {
        if (!query.trim()) {
            loadData();
            return;
        }
        setLoading(true);
        try {
            const res = await Apis.get(`${endpoints['courses']}?q=${query}`);
            setCourses(res.data.results || res.data);
        } catch (e) {
            console.log("Search error:", e);
        } finally {
            setLoading(false);
        }
    };

  
    useEffect(() => {
        if (tab === "my" && user) {
            loadData();
        }
    }, [tab, user]);


    const getDisplayCourses = () => {
        if (tab === "my") {
            return myCourses.map(enrollment => ({
                ...enrollment.course_info,
                enrollment_status: enrollment.status,
                enrollment_progress: enrollment.progress,
            }));
        }
        return courses;
    };

    const displayCourses = getDisplayCourses();

    if (loading && !refreshing) {
        return (
            <View style={[MyStyles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#1976d2" />
                <Text style={{ marginTop: 10, color: '#666' }}>Đang tải...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={MyStyles.container}>
            <View style={{
                backgroundColor: '#1976d2',
                padding: 20,
                paddingBottom: 25,
            }}>
                <Text style={{ color: '#fff', fontSize: 24, fontWeight: 'bold' }}>
                    🎓 Khóa học
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginTop: 5 }}>
                    Học tập nâng cao kỹ năng
                </Text>


                <Searchbar
                    placeholder="Tìm khóa học..."
                    onChangeText={setSearchQuery}
                    value={searchQuery}
                    style={{
                        marginTop: 15,
                        borderRadius: 10,
                        elevation: 0,
                        backgroundColor: '#fff',
                    }}
                    inputStyle={{ fontSize: 14 }}
                />
            </View>


            {user && (
                <View style={{ paddingHorizontal: 15, paddingTop: 15 }}>
                    <SegmentedButtons
                        value={tab}
                        onValueChange={setTab}
                        buttons={[
                            { value: 'all', label: 'Tất cả', icon: 'view-grid' },
                            { value: 'my', label: 'Của tôi', icon: 'bookmark' },
                        ]}
                        style={{ backgroundColor: '#fff' }}
                    />
                </View>
            )}

            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={{ padding: 15 }}
            >

                {error && (
                    <View style={{
                        backgroundColor: '#ffebee',
                        borderRadius: 12,
                        padding: 15,
                        marginBottom: 15,
                    }}>
                        <Text style={{ color: '#c62828', textAlign: 'center' }}>
                            ⚠️ {error}
                        </Text>
                    </View>
                )}

                {displayCourses.length === 0 && !error ? (
                    <View style={{
                        backgroundColor: '#fff',
                        borderRadius: 12,
                        padding: 40,
                        alignItems: 'center',
                    }}>
                        <Icon source="school-outline" size={60} color="#ccc" />
                        <Text style={{ color: '#999', marginTop: 15, textAlign: 'center' }}>
                            {tab === "my"
                                ? "Bạn chưa đăng ký khóa học nào"
                                : searchQuery
                                    ? "Không tìm thấy khóa học"
                                    : "Chưa có khóa học nào"}
                        </Text>
                    </View>
                ) : (
                    displayCourses.map((course) => (
                        <CourseCard
                            key={course.id}
                            course={course}
                            navigation={navigation}
                        />
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

const CourseCard = ({ course, navigation }) => {
    return (
        <TouchableOpacity
            onPress={() => navigation.navigate('CourseDetail', { course })}
            style={{
                backgroundColor: '#fff',
                borderRadius: 12,
                marginBottom: 15,
                elevation: 2,
                overflow: 'hidden',
            }}
        >
   
            {course.image ? (
                <Image
                    source={{ uri: course.image }}
                    style={{ width: '100%', height: 160 }}
                    resizeMode="cover"
                />
            ) : (
                <View style={{
                    width: '100%',
                    height: 160,
                    backgroundColor: '#e3f2fd',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <Icon source="school" size={60} color="#1976d2" />
                </View>
            )}

      
            <View style={{ padding: 15 }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#333' }} numberOfLines={2}>
                    {course.title}
                </Text>

                <Text style={{ color: '#666', marginTop: 5 }} numberOfLines={2}>
                    {course.description || 'Không có mô tả'}
                </Text>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                    <Icon source="account" size={16} color="#666" />
                    <Text style={{ marginLeft: 5, color: '#666', flex: 1 }}>
                        {course.instructor_name || 'N/A'}
                    </Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Icon source="book-open-page-variant" size={16} color="#666" />
                        <Text style={{ marginLeft: 5, color: '#666' }}>
                            {course.lesson_count || 0} bài học
                        </Text>
                    </View>

                    {course.is_free ? (
                        <Chip
                            style={{ backgroundColor: '#e8f5e9' }}
                            textStyle={{ color: '#388e3c', fontWeight: 'bold' }}
                        >
                            Miễn phí
                        </Chip>
                    ) : (
                        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1976d2' }}>
                            {Number(course.price || 0).toLocaleString('vi-VN')}đ
                        </Text>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
};

export default Courses;
