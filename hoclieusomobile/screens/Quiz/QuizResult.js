import { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text, Icon, Button } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import MyStyles from "../../styles/MyStyles";

const QuizResult = ({ navigation, route }) => {
    const { result, quiz, questions, userAnswers } = route.params;
    
    const [showAnswers, setShowAnswers] = useState(false);

    const score = result?.score || 0;
    const correctCount = result?.correct_count || 0;
    const totalQuestions = result?.total || questions?.length || 0;
    const passed = score >= 50; 

    return (
        <SafeAreaView style={[MyStyles.container, { backgroundColor: passed ? '#e8f5e9' : '#ffebee' }]}>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <View style={{
                    backgroundColor: '#fff',
                    margin: 20,
                    borderRadius: 20,
                    padding: 30,
                    alignItems: 'center',
                    elevation: 3,
                }}>
                    <View style={{
                        width: 100,
                        height: 100,
                        borderRadius: 50,
                        backgroundColor: passed ? '#e8f5e9' : '#ffebee',
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginBottom: 20,
                    }}>
                        <Icon 
                            source={passed ? "check-circle" : "close-circle"} 
                            size={60} 
                            color={passed ? '#388e3c' : '#d32f2f'} 
                        />
                    </View>


                    <Text style={{ 
                        fontSize: 60, 
                        fontWeight: 'bold', 
                        color: passed ? '#388e3c' : '#d32f2f',
                    }}>
                        {score}%
                    </Text>
                    
                    <Text style={{ 
                        fontSize: 20, 
                        fontWeight: 'bold', 
                        color: passed ? '#388e3c' : '#d32f2f',
                        marginTop: 10,
                    }}>
                        {passed ? '🎉 Chúc mừng!' : '😢 Chưa đạt'}
                    </Text>

                    <Text style={{ color: '#666', marginTop: 10, fontSize: 16 }}>
                        {quiz?.title}
                    </Text>


                    <View style={{ 
                        flexDirection: 'row', 
                        marginTop: 25,
                        paddingTop: 25,
                        borderTopWidth: 1,
                        borderTopColor: '#f0f0f0',
                    }}>
                        <View style={{ flex: 1, alignItems: 'center' }}>
                            <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#388e3c' }}>
                                {correctCount}
                            </Text>
                            <Text style={{ color: '#666', marginTop: 5 }}>Đúng</Text>
                        </View>
                        <View style={{ 
                            width: 1, 
                            backgroundColor: '#f0f0f0',
                            marginHorizontal: 20,
                        }} />
                        <View style={{ flex: 1, alignItems: 'center' }}>
                            <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#d32f2f' }}>
                                {totalQuestions - correctCount}
                            </Text>
                            <Text style={{ color: '#666', marginTop: 5 }}>Sai</Text>
                        </View>
                        <View style={{ 
                            width: 1, 
                            backgroundColor: '#f0f0f0',
                            marginHorizontal: 20,
                        }} />
                        <View style={{ flex: 1, alignItems: 'center' }}>
                            <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#1976d2' }}>
                                {totalQuestions}
                            </Text>
                            <Text style={{ color: '#666', marginTop: 5 }}>Tổng</Text>
                        </View>
                    </View>


                    <View style={{ width: '100%', marginTop: 25 }}>
                        <Button
                            mode="contained"
                            onPress={() => setShowAnswers(!showAnswers)}
                            style={{ marginBottom: 10, borderRadius: 8 }}
                            buttonColor="#1976d2"
                            icon={showAnswers ? "eye-off" : "eye"}
                        >
                            {showAnswers ? 'Ẩn đáp án' : 'Xem đáp án'}
                        </Button>
                        
                        <Button
                            mode="outlined"
                            onPress={() => navigation.navigate('QuizScreen')}
                            style={{ borderRadius: 8 }}
                        >
                            Về danh sách bài kiểm tra
                        </Button>
                    </View>
                </View>


                {showAnswers && questions && (
                    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
                        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 }}>
                            📋 Xem lại đáp án
                        </Text>

                        {questions.map((question, qIndex) => {
                            const userAnswerId = userAnswers[question.id];
                            const correctAnswer = question.answers?.find(a => a.is_correct);
                            const userAnswer = question.answers?.find(a => a.id === userAnswerId);
                            const isCorrect = userAnswerId === correctAnswer?.id;

                            return (
                                <View key={question.id} style={{
                                    backgroundColor: '#fff',
                                    borderRadius: 12,
                                    padding: 15,
                                    marginBottom: 12,
                                    borderLeftWidth: 4,
                                    borderLeftColor: isCorrect ? '#388e3c' : '#d32f2f',
                                }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                                        <View style={{
                                            width: 28,
                                            height: 28,
                                            borderRadius: 14,
                                            backgroundColor: isCorrect ? '#e8f5e9' : '#ffebee',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            marginRight: 10,
                                        }}>
                                            <Text style={{ 
                                                fontWeight: 'bold',
                                                color: isCorrect ? '#388e3c' : '#d32f2f',
                                            }}>
                                                {qIndex + 1}
                                            </Text>
                                        </View>
                                        <Text style={{ flex: 1, fontWeight: '500', color: '#333', lineHeight: 22 }}>
                                            {question.question_text}
                                        </Text>
                                    </View>

                                    <View style={{ marginTop: 12, marginLeft: 38 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                                            <Icon 
                                                source={isCorrect ? "check" : "close"} 
                                                size={16} 
                                                color={isCorrect ? '#388e3c' : '#d32f2f'} 
                                            />
                                            <Text style={{ 
                                                marginLeft: 8, 
                                                color: isCorrect ? '#388e3c' : '#d32f2f',
                                            }}>
                                                Bạn chọn: {userAnswer?.answer_text || 'Chưa chọn'}
                                            </Text>
                                        </View>

                                        {!isCorrect && (
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                <Icon source="check" size={16} color="#388e3c" />
                                                <Text style={{ marginLeft: 8, color: '#388e3c' }}>
                                                    Đáp án đúng: {correctAnswer?.answer_text || 'N/A'}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default QuizResult;
