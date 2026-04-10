import { useState, useEffect, useContext } from "react";
import { View, ScrollView, TouchableOpacity, Alert, Linking } from "react-native";
import { Text, ActivityIndicator, Icon, IconButton, Button, TextInput, Divider, Avatar, FAB, WebView } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Apis, { endpoints, authApis } from "../../utils/Apis";
import { MyUserContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";


const LessonDetail = ({ navigation, route }) => {
    const { lesson } = route.params;
    const user = useContext(MyUserContext);
    
    const [lessonDetail, setLessonDetail] = useState(lesson);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newComment, setNewComment] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [detailRes, commentsRes] = await Promise.all([
                Apis.get(endpoints['lesson_detail'](lesson.id)),
                Apis.get(endpoints['lesson_comments'](lesson.id)),
            ]);
            setLessonDetail(detailRes.data);
            setComments(commentsRes.data.results || commentsRes.data);
        } catch (e) {
            console.log("Load lesson error:", e);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenVideo = async () => {
        if (!lessonDetail.video_url) {
            Alert.alert('Thông báo', 'Bài học này chưa có video!');
            return;
        }
        try {
            await Linking.openURL(lessonDetail.video_url);
        } catch (e) {
            Alert.alert('Lỗi', 'Không thể mở video!');
        }
    };

    const handleAddComment = async () => {
        if (!user) {
            Alert.alert('Thông báo', 'Vui lòng đăng nhập để bình luận!');
            return;
        }
        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            const token = await AsyncStorage.getItem('token');
            await authApis(token).post(endpoints['lesson_add_comment'](lesson.id), {
                content: newComment.trim()
            });
            setNewComment("");
            loadData();
        } catch (e) {
            console.log("Add comment error:", e);
            Alert.alert('Lỗi', 'Không thể gửi bình luận!');
        } finally {
            setSubmitting(false);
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
                    Bài học
                </Text>
            </View>

            <ScrollView>
  
                <View style={{ backgroundColor: '#fff', padding: 15 }}>
                    <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#333' }}>
                        {lessonDetail.title}
                    </Text>

                    {lessonDetail.course_name && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                            <Icon source="school" size={16} color="#666" />
                            <Text style={{ marginLeft: 8, color: '#666' }}>
                                {lessonDetail.course_name}
                            </Text>
                        </View>
                    )}

                
                    {lessonDetail.video_url && (
                        <TouchableOpacity
                            onPress={handleOpenVideo}
                            style={{
                                marginTop: 15,
                                backgroundColor: '#e3f2fd',
                                borderRadius: 12,
                                padding: 20,
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Icon source="play-circle" size={40} color="#1976d2" />
                            <View style={{ marginLeft: 15 }}>
                                <Text style={{ fontWeight: '600', color: '#1976d2', fontSize: 16 }}>
                                    Xem Video Bài Học
                                </Text>
                                <Text style={{ color: '#666', marginTop: 4 }}>
                                    Nhấn để xem video
                                </Text>
                            </View>
                        </TouchableOpacity>
                    )}
                </View>

    
                {lessonDetail.content && (
                    <View style={{ backgroundColor: '#fff', padding: 15, marginTop: 10 }}>
                        <Text style={{ fontWeight: '600', color: '#333', marginBottom: 10 }}>
                            📝 Nội dung bài học
                        </Text>
                        <Text style={{ fontWeight: '600', color: '#333', marginBottom: 10 }}>
                            {lessonDetail.content}
                        </Text>
                    </View>
                )}

        
                <View style={{ backgroundColor: '#fff', padding: 15, marginTop: 10 }}>
                    <Text style={{ fontWeight: '600', color: '#333', marginBottom: 15 }}>
                        💬 Bình luận ({comments.length})
                    </Text>

                    <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginBottom: 15 }}>
                        <TextInput
                            placeholder="Viết bình luận hoặc câu hỏi..."
                            value={newComment}
                            onChangeText={setNewComment}
                            mode="outlined"
                            style={{ flex: 1, backgroundColor: '#fff', maxHeight: 100 }}
                            multiline
                            dense
                        />
                        <IconButton
                            icon="send"
                            mode="contained"
                            iconColor="#fff"
                            containerColor="#1976d2"
                            size={20}
                            onPress={handleAddComment}
                            disabled={submitting || !newComment.trim()}
                            loading={submitting}
                            style={{ marginLeft: 8 }}
                        />
                    </View>

                    <Divider />

        
                    {comments.length === 0 ? (
                        <View style={{ padding: 20, alignItems: 'center' }}>
                            <Icon source="comment-outline" size={40} color="#ccc" />
                            <Text style={{ color: '#999', marginTop: 10 }}>
                                Chưa có bình luận. Hãy là người đầu tiên!
                            </Text>
                        </View>
                    ) : (
                        comments.map((comment) => (
                            <View key={comment.id} style={{
                                flexDirection: 'row',
                                paddingVertical: 12,
                                borderBottomWidth: 1,
                                borderBottomColor: '#f5f5f5',
                            }}>
                                <Avatar.Text 
                                    size={36} 
                                    label={comment.user_name?.charAt(0)?.toUpperCase() || 'U'} 
                                    style={{ backgroundColor: '#e3f2fd' }}
                                    labelStyle={{ color: '#1976d2' }}
                                />
                                <View style={{ flex: 1, marginLeft: 10 }}>
                                    <Text style={{ fontWeight: '600', color: '#333' }}>
                                        {comment.user_name || 'Ẩn danh'}
                                    </Text>
                                    <Text style={{ color: '#666', marginTop: 4 }}>
                                        {comment.content}
                                    </Text>
                                    <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                                        {comment.created_date ? new Date(comment.created_date).toLocaleDateString('vi-VN') : ''}
                                    </Text>
                                </View>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default LessonDetail;
