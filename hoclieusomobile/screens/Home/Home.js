import { useState, useEffect, useCallback } from "react";
import { View, ScrollView, RefreshControl, TouchableOpacity, FlatList, Image } from "react-native";
import { Text, Searchbar, ActivityIndicator, Card, Icon, Chip } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import Apis, { endpoints } from "../../utils/Apis";
import MyStyles from "../../styles/MyStyles";

const Home = ({ navigation }) => {
    const [subjects, setSubjects] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const loadData = async () => {
        try {
            const [subjectsRes, documentsRes] = await Promise.all([
                Apis.get(endpoints['subjects']),
                Apis.get(endpoints['documents']),
            ]);
            setSubjects(subjectsRes.data.results || subjectsRes.data);
            setDocuments(documentsRes.data.results || documentsRes.data);
        } catch (e) {
            console.log("Load home error:", e);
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
            const res = await Apis.get(`${endpoints['documents']}?q=${query}`);
            setDocuments(res.data.results || res.data);
        } catch (e) {
            console.log("Search error:", e);
        } finally {
            setLoading(false);
        }
    };


    const colors = ['#1976d2', '#388e3c', '#f57c00', '#d32f2f', '#7b1fa2', '#0097a7'];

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
                    📚 Học Liệu Số
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginTop: 5 }}>
                    Khám phá và học tập mọi lúc mọi nơi
                </Text>

  
                <Searchbar
                    placeholder="Tìm kiếm tài liệu..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    style={{
                        marginTop: 15,
                        borderRadius: 10,
                        elevation: 0,
                        backgroundColor: '#fff',
                    }}
                    inputStyle={{ fontSize: 14 }}
                />
            </View>

            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={{ padding: 15 }}
            >
   
                <View style={{ marginBottom: 20 }}>
                    <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 }}>
                        📖 Môn học
                    </Text>

                    {subjects.length === 0 ? (
                        <Text style={{ color: '#999', textAlign: 'center', padding: 20 }}>
                            Chưa có môn học nào
                        </Text>
                    ) : (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {subjects.map((subject, index) => (
                                <TouchableOpacity
                                    key={subject.id}
                                    onPress={() => navigation.navigate('SubjectDetail', { subject })}
                                    style={{
                                        backgroundColor: '#fff',
                                        borderRadius: 12,
                                        padding: 15,
                                        marginRight: 12,
                                        width: 140,
                                        elevation: 2,
                                        alignItems: 'center',
                                    }}
                                >
                                    <View style={{
                                        width: 50,
                                        height: 50,
                                        borderRadius: 25,
                                        backgroundColor: `${colors[index % colors.length]}20`,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        marginBottom: 10,
                                    }}>
                                        <Icon
                                            source="book-open-variant"
                                            size={24}
                                            color={colors[index % colors.length]}
                                        />
                                    </View>
                                    <Text
                                        style={{
                                            fontWeight: '600',
                                            textAlign: 'center',
                                            color: '#333',
                                        }}
                                        numberOfLines={2}
                                    >
                                        {subject.name}
                                    </Text>
                                    <Text style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                                        {subject.topic_count || 0} chủ đề
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}
                </View>

       
                <View>
                    <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 }}>
                        📄 Tài liệu mới nhất
                    </Text>

                    {documents.length === 0 ? (
                        <View style={{
                            backgroundColor: '#fff',
                            borderRadius: 12,
                            padding: 30,
                            alignItems: 'center'
                        }}>
                            <Icon source="file-document-outline" size={50} color="#ccc" />
                            <Text style={{ color: '#999', marginTop: 10 }}>
                                {searchQuery ? 'Không tìm thấy tài liệu' : 'Chưa có tài liệu nào'}
                            </Text>
                        </View>
                    ) : (
                        documents.slice(0, 10).map((doc) => (
                            <TouchableOpacity
                                key={doc.id}
                                onPress={() => navigation.navigate('DocumentDetail', { document: doc })}
                                style={{
                                    backgroundColor: '#fff',
                                    borderRadius: 12,
                                    padding: 15,
                                    marginBottom: 12,
                                    elevation: 2,
                                    flexDirection: 'row',
                                }}
                            >
                         
                                <View style={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 8,
                                    backgroundColor: '#e3f2fd',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}>
                                    <Icon
                                        source={
                                            doc.file_type === 'pdf' ? 'file-pdf-box' :
                                                doc.file_type === 'doc' || doc.file_type === 'docx' ? 'file-word' :
                                                    doc.file_type === 'video' ? 'file-video' :
                                                        'file-document'
                                        }
                                        size={30}
                                        color="#1976d2"
                                    />
                                </View>

                    
                                <View style={{ flex: 1, marginLeft: 12, marginRight: 8 }}>
                                    <Text style={{ fontWeight: '600', color: '#333' }} numberOfLines={2}>
                                        {doc.title}
                                    </Text>
                                    <Text style={{ fontSize: 13, color: '#666', marginTop: 4 }} numberOfLines={1}>
                                        {doc.topic_name || 'Chưa phân loại'}
                                    </Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                                        <View style={{
                                            backgroundColor: '#e8f5e9',
                                            paddingHorizontal: 8,
                                            paddingVertical: 4,
                                            borderRadius: 12,
                                            marginRight: 8,
                                        }}>
                                            <Text style={{ fontSize: 10, color: '#388e3c', fontWeight: '600' }}>
                                                {doc.file_type?.toUpperCase() || 'FILE'}
                                            </Text>
                                        </View>
                                        <Text style={{ fontSize: 12, color: '#999' }}>
                                            👁 {doc.view_count || 0}
                                        </Text>
                                    </View>
                                </View>

                                <Icon source="chevron-right" size={24} color="#ccc" style={{ alignSelf: 'center' }} />
                            </TouchableOpacity>
                        ))
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default Home;
