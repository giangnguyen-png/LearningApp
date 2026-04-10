import { useState, useEffect, useContext } from "react";
import { View, ScrollView, TouchableOpacity, Linking, Alert } from "react-native";
import { Text, ActivityIndicator, Icon, IconButton, Button, TextInput, Divider, Avatar } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from 'react-native-webview';
import AsyncStorage from "@react-native-async-storage/async-storage";
import Apis, { endpoints, authApis } from "../../utils/Apis";
import { MyUserContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";

const DocumentDetail = ({ navigation, route }) => {
    const { document } = route.params;
    const user = useContext(MyUserContext);
    
    const [docDetail, setDocDetail] = useState(document);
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
                Apis.get(endpoints['document_detail'](document.id)),
                Apis.get(endpoints['document_comments'](document.id)),
            ]);
            setDocDetail(detailRes.data);
            setComments(commentsRes.data.results || commentsRes.data);
        } catch (e) {
            console.log("Load document error:", e);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenFile = async () => {
        if (!docDetail.file) {
            Alert.alert('Thông báo', 'Không có file để mở!');
            return;
        }
        try {
          
            let fileUrl = docDetail.file;
            if (!fileUrl.startsWith('http://') && !fileUrl.startsWith('https://')) {
                const baseUrl = Apis.defaults.baseURL || 'http://localhost:8000';
                fileUrl = `${baseUrl}${fileUrl}`;
            }
            
            console.log('Opening file:', fileUrl);
            const supported = await Linking.canOpenURL(fileUrl);
            if (supported) {
                await Linking.openURL(fileUrl);
            } else {
                Alert.alert('Lỗi', 'Không thể mở loại file này!');
            }
        } catch (e) {
            console.log('Open file error:', e);
            Alert.alert('Lỗi', 'Không thể mở file!');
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
            await authApis(token).post(endpoints['document_add_comment'](document.id), {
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

    const getFileIcon = (docType) => {
        switch (docType) {
            case 'slide': return 'file-powerpoint';
            case 'textbook': return 'book-open-variant';
            case 'lecture': return 'file-document';
            case 'video': return 'file-video';
            case 'reference': return 'file-chart';
            default: return 'file-document';
        }
    };

    const getFileColor = (docType) => {
        switch (docType) {
            case 'slide': return '#f57c00';
            case 'textbook': return '#1976d2';
            case 'lecture': return '#388e3c';
            case 'video': return '#7b1fa2';
            case 'reference': return '#d32f2f';
            default: return '#666';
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
                    Chi tiết tài liệu
                </Text>
            </View>

            <ScrollView>

                <View style={{
                    backgroundColor: '#fff',
                    padding: 20,
                    alignItems: 'center',
                }}>
                    <View style={{
                        width: 80,
                        height: 80,
                        borderRadius: 12,
                        backgroundColor: `${getFileColor(docDetail.document_type)}15`,
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginBottom: 15,
                    }}>
                        <Icon 
                            source={getFileIcon(docDetail.document_type)} 
                            size={45} 
                            color={getFileColor(docDetail.document_type)} 
                        />
                    </View>
                    
                    <Text style={{ 
                        fontSize: 20, 
                        fontWeight: 'bold', 
                        color: '#333',
                        textAlign: 'center',
                    }}>
                        {docDetail.title}
                    </Text>

                    <View style={{ 
                        flexDirection: 'row', 
                        marginTop: 12,
                        alignItems: 'center',
                    }}>
                        <View style={{ 
                            flexDirection: 'row', 
                            alignItems: 'center',
                        }}>
                            <Icon source="eye" size={16} color="#666" />
                            <Text style={{ marginLeft: 5, color: '#666' }}>
                                {docDetail.view_count || 0} lượt xem
                            </Text>
                        </View>
                    </View>

                    {docDetail.file && (
                        <Button
                            mode="contained"
                            icon="download"
                            onPress={handleOpenFile}
                            style={{ marginTop: 20, borderRadius: 8 }}
                            buttonColor={getFileColor(docDetail.document_type)}
                        >
                            Mở tài liệu
                        </Button>
                    )}
                </View>

    
                {docDetail.description && (
                    <View style={{
                        backgroundColor: '#fff',
                        padding: 15,
                        marginTop: 10,
                    }}>
                        <Text style={{ fontWeight: '600', color: '#333', marginBottom: 8 }}>
                            Mô tả
                        </Text>
                        <Text style={{ color: '#666', lineHeight: 22 }}>
                            {docDetail.description}
                        </Text>
                    </View>
                )}

        
                {docDetail.content && (
                    <View style={{
                        backgroundColor: '#fff',
                        padding: 15,
                        marginTop: 10,
                    }}>
                        <Text style={{ fontWeight: '600', color: '#333', marginBottom: 8 }}>
                            Nội dung
                        </Text>
                        <WebView 
                            source={{ 
                                html: `
                                    <!DOCTYPE html>
                                    <html>
                                    <head>
                                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                        <style>
                                            body { 
                                                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                                                padding: 0;
                                                margin: 0;
                                                color: #333;
                                                line-height: 1.6;
                                            }
                                            img { max-width: 100%; height: auto; }
                                            p { margin: 10px 0; }
                                            h1, h2, h3 { color: #333; margin-top: 15px; }
                                        </style>
                                    </head>
                                    <body>${docDetail.content}</body>
                                    </html>
                                ` 
                            }}
                            style={{ height: 300, backgroundColor: 'transparent' }}
                            scrollEnabled={false}
                            showsVerticalScrollIndicator={false}
                        />
                    </View>
                )}

           
                <View style={{
                    backgroundColor: '#fff',
                    padding: 15,
                    marginTop: 10,
                }}>
                    <Text style={{ fontWeight: '600', color: '#333', marginBottom: 10 }}>
                        Thông tin
                    </Text>
                    
                    <InfoRow icon="folder" label="Chủ đề" value={docDetail.topic_name || 'Chưa phân loại'} />
                    <InfoRow icon="file" label="Loại file" value={docDetail.document_type ? (
                        docDetail.document_type === 'lecture' ? 'Bài giảng' :
                        docDetail.document_type === 'slide' ? 'Slide' :
                        docDetail.document_type === 'textbook' ? 'Giáo trình' :
                        docDetail.document_type === 'video' ? 'Video' :
                        docDetail.document_type === 'reference' ? 'Tham khảo' : 'Khác'
                    ) : 'Chưa rõ'} />
                    <InfoRow icon="account" label="Người đăng" value={docDetail.author_name || 'Ẩn danh'} />
                    <InfoRow 
                        icon="calendar" 
                        label="Ngày đăng" 
                        value={docDetail.created_date ? new Date(docDetail.created_date).toLocaleDateString('vi-VN') : 'Chưa cập nhật'} 
                    />
                </View>

   
                <View style={{
                    backgroundColor: '#fff',
                    padding: 15,
                    marginTop: 10,
                }}>
                    <Text style={{ fontWeight: '600', color: '#333', marginBottom: 15 }}>
                        Bình luận ({comments.length})
                    </Text>

    
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginBottom: 15 }}>
                        <TextInput
                            placeholder="Viết bình luận..."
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
                            <Text style={{ color: '#999', marginTop: 10 }}>Chưa có bình luận</Text>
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


const InfoRow = ({ icon, label, value }) => (
    <View style={{ 
        flexDirection: 'row', 
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f5f5f5',
    }}>
        <Icon source={icon} size={18} color="#666" />
        <Text style={{ marginLeft: 10, color: '#666', width: 90 }}>{label}</Text>
        <Text style={{ flex: 1, color: '#333' }}>{value}</Text>
    </View>
);

export default DocumentDetail;
