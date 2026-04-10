import { useState, useEffect, useCallback, useContext } from "react";
import { View, ScrollView, RefreshControl, TouchableOpacity } from "react-native";
import { Text, ActivityIndicator, Icon, Chip } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import Apis, { endpoints } from "../../utils/Apis";
import { MyUserContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";

const Quiz = ({ navigation }) => {
    const user = useContext(MyUserContext);
    
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async () => {
        try {
            const res = await Apis.get(endpoints['quizzes']);
            setQuizzes(res.data.results || res.data);
        } catch (e) {
            console.log("Load quizzes error:", e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadData();
    }, []);

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'easy': return '#388e3c';
            case 'medium': return '#f57c00';
            case 'hard': return '#d32f2f';
            default: return '#666666';
        }
    };

    const getDifficultyBgColor = (difficulty) => {
        switch (difficulty) {
            case 'easy': return '#e8f5e9';
            case 'medium': return '#fff3e0';
            case 'hard': return '#ffebee';
            default: return '#f5f5f5';
        }
    };

    const getDifficultyLabel = (difficulty) => {
        switch (difficulty) {
            case 'easy': return 'Dễ';
            case 'medium': return 'Trung bình';
            case 'hard': return 'Khó';
            default: return 'Trung bình';
        }
    };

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
                    📝 Bài kiểm tra
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginTop: 5 }}>
                    Kiểm tra kiến thức của bạn
                </Text>
            </View>

            <ScrollView 
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={{ padding: 15 }}
            >
                {quizzes.length === 0 ? (
                    <View style={{
                        backgroundColor: '#fff',
                        borderRadius: 12,
                        padding: 40,
                        alignItems: 'center',
                    }}>
                        <Icon source="clipboard-text-outline" size={60} color="#ccc" />
                        <Text style={{ color: '#999', marginTop: 15, textAlign: 'center' }}>
                            Chưa có bài kiểm tra nào
                        </Text>
                    </View>
                ) : (
                    quizzes.map((quiz) => (
                        <TouchableOpacity
                            key={quiz.id}
                            onPress={() => {
                                if (!user) {
                                    navigation.navigate('Tài khoản');
                                    return;
                                }
                                navigation.navigate('QuizAttempt', { quiz });
                            }}
                            style={{
                                backgroundColor: '#fff',
                                borderRadius: 12,
                                padding: 15,
                                marginBottom: 12,
                                elevation: 2,
                            }}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                                <View style={{
                                    width: 50,
                                    height: 50,
                                    borderRadius: 10,
                                    backgroundColor: '#e3f2fd',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}>
                                    <Icon source="clipboard-text-clock" size={28} color="#1976d2" />
                                </View>
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={{ fontSize: 16, fontWeight: '600', color: '#333' }} numberOfLines={2}>
                                        {quiz.title}
                                    </Text>
                                    {quiz.course_name && (
                                        <Text style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
                                            📚 {quiz.course_name}
                                        </Text>
                                    )}
                                </View>
                            </View>

                            <View style={{ 
                                flexDirection: 'row', 
                                alignItems: 'center', 
                                marginTop: 12,
                                paddingTop: 12,
                                borderTopWidth: 1,
                                borderTopColor: '#f5f5f5',
                            }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                    <Icon source="help-circle" size={16} color="#666" />
                                    <Text style={{ marginLeft: 5, color: '#666', fontSize: 13 }}>
                                        {quiz.question_count || 0} câu
                                    </Text>
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                    <Icon source="clock-outline" size={16} color="#666" />
                                    <Text style={{ marginLeft: 5, color: '#666', fontSize: 13 }}>
                                        {quiz.time_limit || 30}p
                                    </Text>
                                </View>
                                <View style={{
                                    backgroundColor: getDifficultyBgColor(quiz.difficulty),
                                    paddingHorizontal: 10,
                                    paddingVertical: 4,
                                    borderRadius: 12,
                                }}>
                                    <Text style={{ 
                                        color: getDifficultyColor(quiz.difficulty),
                                        fontSize: 11,
                                        fontWeight: '600',
                                    }}>
                                        {getDifficultyLabel(quiz.difficulty)}
                                    </Text>
                                </View>
                            </View>

                            {!user && (
                                <View style={{
                                    marginTop: 12,
                                    padding: 10,
                                    backgroundColor: '#fff3e0',
                                    borderRadius: 8,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                }}>
                                    <Icon source="information" size={18} color="#f57c00" />
                                    <Text style={{ marginLeft: 8, color: '#f57c00', fontSize: 13 }}>
                                        Đăng nhập để làm bài
                                    </Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default Quiz;
