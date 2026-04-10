import { useState, useEffect } from "react";
import { View, ScrollView, TouchableOpacity, Image } from "react-native";
import { Text, ActivityIndicator, Icon, Chip, IconButton } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import Apis, { endpoints } from "../../utils/Apis";
import MyStyles from "../../styles/MyStyles";

const SubjectDetail = ({ navigation, route }) => {
    const { subject } = route.params;
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadTopics = async () => {
            try {
                const res = await Apis.get(endpoints['subject_topics'](subject.id));
                setTopics(res.data.results || res.data);
            } catch (e) {
                console.log("Load topics error:", e);
            } finally {
                setLoading(false);
            }
        };
        loadTopics();
    }, [subject.id]);

    const colors = ['#1976d2', '#388e3c', '#f57c00', '#d32f2f', '#7b1fa2', '#0097a7'];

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
                <View style={{ flex: 1 }}>
                    <Text style={{ color: '#fff', fontSize: 20, fontWeight: 'bold' }}>
                        {subject.name}
                    </Text>
                    {subject.description && (
                        <Text style={{ color: 'rgba(255,255,255,0.8)', marginTop: 4 }} numberOfLines={1}>
                            {subject.description}
                        </Text>
                    )}
                </View>
            </View>

            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#1976d2" />
                </View>
            ) : (
                <ScrollView contentContainerStyle={{ padding: 15 }}>
                    <Text style={{ fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 15 }}>
                        📁 Chủ đề ({topics.length})
                    </Text>

                    {topics.length === 0 ? (
                        <View style={{
                            backgroundColor: '#fff',
                            borderRadius: 12,
                            padding: 40,
                            alignItems: 'center',
                        }}>
                            <Icon source="folder-open-outline" size={60} color="#ccc" />
                            <Text style={{ color: '#999', marginTop: 15 }}>
                                Chưa có chủ đề nào
                            </Text>
                        </View>
                    ) : (
                        topics.map((topic, index) => (
                            <TopicCard
                                key={topic.id}
                                topic={topic}
                                color={colors[index % colors.length]}
                                navigation={navigation}
                            />
                        ))
                    )}
                </ScrollView>
            )}
        </SafeAreaView>
    );
};


const TopicCard = ({ topic, color, navigation }) => {
    const [documents, setDocuments] = useState([]);
    const [expanded, setExpanded] = useState(false);
    const [loading, setLoading] = useState(false);

    const loadDocuments = async () => {
        if (documents.length > 0) {
            setExpanded(!expanded);
            return;
        }
        
        setLoading(true);
        try {
            const res = await Apis.get(endpoints['topic_documents'](topic.id));
            setDocuments(res.data.results || res.data);
            setExpanded(true);
        } catch (e) {
            console.log("Load documents error:", e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{
            backgroundColor: '#fff',
            borderRadius: 12,
            marginBottom: 12,
            elevation: 2,
            overflow: 'hidden',
        }}>
  
            <TouchableOpacity
                onPress={loadDocuments}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 15,
                }}
            >
                <View style={{
                    width: 45,
                    height: 45,
                    borderRadius: 8,
                    backgroundColor: `${color}15`,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <Icon source="folder" size={24} color={color} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={{ fontWeight: '600', color: '#333' }}>
                        {topic.name}
                    </Text>
                    <Text style={{ fontSize: 13, color: '#999', marginTop: 2 }}>
                        {topic.document_count || 0} tài liệu
                    </Text>
                </View>
                {loading ? (
                    <ActivityIndicator size="small" color={color} />
                ) : (
                    <Icon 
                        source={expanded ? "chevron-up" : "chevron-down"} 
                        size={24} 
                        color="#999" 
                    />
                )}
            </TouchableOpacity>

    
            {expanded && documents.length > 0 && (
                <View style={{ borderTopWidth: 1, borderTopColor: '#f0f0f0' }}>
                    {documents.map((doc) => (
                        <TouchableOpacity
                            key={doc.id}
                            onPress={() => navigation.navigate('DocumentDetail', { document: doc })}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                padding: 12,
                                paddingLeft: 20,
                                borderBottomWidth: 1,
                                borderBottomColor: '#f5f5f5',
                            }}
                        >
                            <Icon 
                                source={
                                    doc.file_type === 'pdf' ? 'file-pdf-box' :
                                    doc.file_type === 'doc' || doc.file_type === 'docx' ? 'file-word' :
                                    doc.file_type === 'video' ? 'file-video' :
                                    'file-document'
                                } 
                                size={22} 
                                color={color} 
                            />
                            <Text style={{ flex: 1, marginLeft: 10, color: '#333' }} numberOfLines={1}>
                                {doc.title}
                            </Text>
                            <Chip 
                                style={{ 
                                    backgroundColor: '#f5f5f5', 
                                    height: 35,
                                }}
                                textStyle={{ fontSize: 10 }}
                            >
                                {doc.file_type?.toUpperCase() || 'FILE'}
                            </Chip>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {expanded && documents.length === 0 && (
                <View style={{ 
                    padding: 20, 
                    alignItems: 'center',
                    borderTopWidth: 1,
                    borderTopColor: '#f0f0f0',
                }}>
                    <Text style={{ color: '#999' }}>Chưa có tài liệu</Text>
                </View>
            )}
        </View>
    );
};

export default SubjectDetail;
