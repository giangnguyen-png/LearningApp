import { useState, useEffect, useContext, useRef } from "react";
import { View, ScrollView, TouchableOpacity, Alert, BackHandler } from "react-native";
import { Text, ActivityIndicator, Icon, IconButton, Button, RadioButton, ProgressBar } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Apis, { endpoints, authApis } from "../../utils/Apis";
import { MyUserContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";

const QuizAttempt = ({ navigation, route }) => {
    const { quiz } = route.params;
    const user = useContext(MyUserContext);
    
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(quiz.duration * 60 || 1800); // seconds
    const [submitting, setSubmitting] = useState(false);
    
    const timerRef = useRef(null);

    useEffect(() => {
        loadQuestions();
        

        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            confirmExit();
            return true;
        });

        return () => {
            backHandler.remove();
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    useEffect(() => {
        if (!loading && questions.length > 0) {

            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current);
                        handleSubmit(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
    }, [loading, questions]);

    const loadQuestions = async () => {
        try {
            const res = await Apis.get(endpoints['quiz_detail'](quiz.id));
            const quizData = res.data;
            
            if (quizData.questions && quizData.questions.length > 0) {
                setQuestions(quizData.questions);
            } else {
                Alert.alert('Thông báo', 'Bài kiểm tra này chưa có câu hỏi!');
                navigation.goBack();
            }
        } catch (e) {
            console.log("Load questions error:", e);
            Alert.alert('Lỗi', 'Không thể tải bài kiểm tra!');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const confirmExit = () => {
        Alert.alert(
            'Xác nhận',
            'Bạn có muốn thoát? Bài làm của bạn sẽ không được lưu!',
            [
                { text: 'Tiếp tục làm', style: 'cancel' },
                { text: 'Thoát', style: 'destructive', onPress: () => navigation.goBack() },
            ]
        );
    };

    const selectAnswer = (questionId, answerId) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: answerId
        }));
    };

    const handleSubmit = async (autoSubmit = false) => {
        if (!autoSubmit) {
            const answeredCount = Object.keys(answers).length;
            if (answeredCount < questions.length) {
                Alert.alert(
                    'Xác nhận',
                    `Bạn mới trả lời ${answeredCount}/${questions.length} câu. Bạn có chắc muốn nộp bài?`,
                    [
                        { text: 'Tiếp tục làm', style: 'cancel' },
                        { text: 'Nộp bài', onPress: () => processSubmit() },
                    ]
                );
                return;
            }
        }
        processSubmit();
    };

    const processSubmit = async () => {
        if (timerRef.current) clearInterval(timerRef.current);
        
        setSubmitting(true);
        try {
            const token = await AsyncStorage.getItem('token');
            const res = await authApis(token).post(endpoints['quiz_submit'](quiz.id), {
                answers: answers
            });
            
            navigation.replace('QuizResult', { 
                result: res.data,
                quiz: quiz,
                questions: questions,
                userAnswers: answers,
            });
        } catch (e) {
            console.log("Submit quiz error:", e);
            
      
            let correctCount = 0;
            questions.forEach(q => {
                const userAnswer = answers[q.id];
                const correctAnswer = q.answers?.find(a => a.is_correct);
                if (userAnswer && correctAnswer && userAnswer === correctAnswer.id) {
                    correctCount++;
                }
            });
            
            const score = Math.round((correctCount / questions.length) * 100);
            navigation.replace('QuizResult', { 
                result: { score, correct_count: correctCount, total: questions.length },
                quiz: quiz,
                questions: questions,
                userAnswers: answers,
            });
        } finally {
            setSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <View style={[MyStyles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#1976d2" />
                <Text style={{ marginTop: 10, color: '#666' }}>Đang tải câu hỏi...</Text>
            </View>
        );
    }

    const currentQuestion = questions[currentIndex];
    const progress = (currentIndex + 1) / questions.length;

    return (
        <SafeAreaView style={MyStyles.container}>
   
            <View style={{
                backgroundColor: '#1976d2',
                padding: 15,
                flexDirection: 'row',
                alignItems: 'center',
            }}>
                <IconButton
                    icon="close"
                    iconColor="#fff"
                    size={24}
                    onPress={confirmExit}
                />
                <View style={{ flex: 1 }}>
                    <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }} numberOfLines={1}>
                        {quiz.title}
                    </Text>
                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 }}>
                        Câu {currentIndex + 1}/{questions.length}
                    </Text>
                </View>
                <View style={{
                    backgroundColor: timeLeft < 60 ? '#d32f2f' : 'rgba(255,255,255,0.2)',
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 20,
                    flexDirection: 'row',
                    alignItems: 'center',
                }}>
                    <Icon source="clock-outline" size={18} color="#fff" />
                    <Text style={{ color: '#fff', fontWeight: 'bold', marginLeft: 5 }}>
                        {formatTime(timeLeft)}
                    </Text>
                </View>
            </View>

 
            <ProgressBar progress={progress} color="#1976d2" style={{ height: 4 }} />

            <ScrollView contentContainerStyle={{ padding: 15 }}>
                <View style={{
                    backgroundColor: '#fff',
                    borderRadius: 12,
                    padding: 20,
                    marginBottom: 15,
                }}>
                    <Text style={{ fontSize: 17, fontWeight: '500', color: '#333', lineHeight: 26 }}>
                        {currentQuestion?.question_text}
                    </Text>
                </View>


                <View style={{ marginBottom: 20 }}>
                    {currentQuestion?.answers?.map((answer, index) => {
                        const isSelected = answers[currentQuestion.id] === answer.id;
                        const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
                        
                        return (
                            <TouchableOpacity
                                key={answer.id}
                                onPress={() => selectAnswer(currentQuestion.id, answer.id)}
                                style={{
                                    backgroundColor: isSelected ? '#e3f2fd' : '#fff',
                                    borderWidth: 2,
                                    borderColor: isSelected ? '#1976d2' : '#e0e0e0',
                                    borderRadius: 12,
                                    padding: 15,
                                    marginBottom: 10,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                }}
                            >
                                <View style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 16,
                                    backgroundColor: isSelected ? '#1976d2' : '#f5f5f5',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}>
                                    <Text style={{ 
                                        fontWeight: 'bold', 
                                        color: isSelected ? '#fff' : '#666' 
                                    }}>
                                        {labels[index]}
                                    </Text>
                                </View>
                                <Text style={{ 
                                    flex: 1, 
                                    marginLeft: 12, 
                                    fontSize: 15, 
                                    color: '#333' 
                                }}>
                                    {answer.answer_text}
                                </Text>
                                {isSelected && (
                                    <Icon source="check-circle" size={24} color="#1976d2" />
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>


                <View style={{ 
                    flexDirection: 'row', 
                    flexWrap: 'wrap',
                    marginBottom: 20,
                }}>
                    {questions.map((q, index) => {
                        const isAnswered = !!answers[q.id];
                        const isCurrent = index === currentIndex;
                        
                        return (
                            <TouchableOpacity
                                key={q.id}
                                onPress={() => setCurrentIndex(index)}
                                style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 8,
                                    marginRight: 8,
                                    marginBottom: 8,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    backgroundColor: isCurrent ? '#1976d2' : isAnswered ? '#e8f5e9' : '#fff',
                                    borderWidth: 1,
                                    borderColor: isCurrent ? '#1976d2' : isAnswered ? '#388e3c' : '#e0e0e0',
                                }}
                            >
                                <Text style={{ 
                                    fontWeight: '600',
                                    color: isCurrent ? '#fff' : isAnswered ? '#388e3c' : '#666',
                                }}>
                                    {index + 1}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>

            <View style={{
                backgroundColor: '#fff',
                padding: 15,
                flexDirection: 'row',
                alignItems: 'center',
                borderTopWidth: 1,
                borderTopColor: '#f0f0f0',
            }}>
                <Button
                    mode="outlined"
                    onPress={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                    disabled={currentIndex === 0}
                    style={{ flex: 1, marginRight: 10 }}
                >
                    Trước
                </Button>
                
                {currentIndex === questions.length - 1 ? (
                    <Button
                        mode="contained"
                        onPress={() => handleSubmit(false)}
                        loading={submitting}
                        disabled={submitting}
                        buttonColor="#388e3c"
                        style={{ flex: 1 }}
                    >
                        Nộp bài
                    </Button>
                ) : (
                    <Button
                        mode="contained"
                        onPress={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
                        buttonColor="#1976d2"
                        style={{ flex: 1 }}
                    >
                        Tiếp theo
                    </Button>
                )}
            </View>
        </SafeAreaView>
    );
};

export default QuizAttempt;
