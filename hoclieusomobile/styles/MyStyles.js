import { StyleSheet } from "react-native";

export default StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    safeArea: {
        flex: 1,
        marginTop: 50,
    },
    row: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    spaceBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    center: {
        justifyContent: "center",
        alignItems: "center",
    },
    margin: {
        margin: 8,
    },
    marginVertical: {
        marginVertical: 8,
    },
    marginHorizontal: {
        marginHorizontal: 8,
    },
    padding: {
        padding: 10,
    },
    paddingHorizontal: {
        paddingHorizontal: 15,
    },
    
    // Typography
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#417690",
        textAlign: "center",
        marginVertical: 15,
    },
    subtitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#333",
        marginVertical: 10,
    },
    text: {
        fontSize: 14,
        color: "#666",
    },
    textBold: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#333",
    },
    textSmall: {
        fontSize: 12,
        color: "#999",
    },
    textWhite: {
        color: "#fff",
    },
    textPrimary: {
        color: "#417690",
    },
    textSuccess: {
        color: "#28a745",
    },
    textDanger: {
        color: "#dc3545",
    },
    
    // Images
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    avatarSmall: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    avatarLarge: {
        width: 150,
        height: 150,
        borderRadius: 75,
    },
    thumbnail: {
        width: 120,
        height: 80,
        borderRadius: 8,
    },
    coverImage: {
        width: "100%",
        height: 200,
        borderRadius: 8,
    },
    
    // Cards
    card: {
        backgroundColor: "#fff",
        borderRadius: 10,
        padding: 15,
        marginVertical: 8,
        marginHorizontal: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    cardFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#eee",
    },
    
    // Buttons
    button: {
        marginVertical: 8,
    },
    buttonRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginVertical: 10,
    },
    
    // Form
    input: {
        marginVertical: 8,
        backgroundColor: "#fff",
    },
    inputError: {
        borderColor: "#dc3545",
    },
    
    // List
    listItem: {
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    
    // Chip/Tag
    chip: {
        margin: 4,
    },
    chipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginVertical: 8,
    },
    
    // Badge
    badge: {
        backgroundColor: "#417690",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "bold",
    },
    
    // Progress
    progressBar: {
        height: 8,
        borderRadius: 4,
        backgroundColor: "#e0e0e0",
        marginVertical: 8,
    },
    progressFill: {
        height: "100%",
        borderRadius: 4,
        backgroundColor: "#417690",
    },
    
    // Empty state
    emptyState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 40,
    },
    emptyText: {
        fontSize: 16,
        color: "#999",
        textAlign: "center",
        marginTop: 20,
    },
    
    // Section
    section: {
        marginVertical: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 10,
        paddingHorizontal: 15,
    },
    
    // Stats
    statsContainer: {
        flexDirection: "row",
        justifyContent: "space-around",
        paddingVertical: 20,
        backgroundColor: "#fff",
    },
    statItem: {
        alignItems: "center",
    },
    statNumber: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#417690",
    },
    statLabel: {
        fontSize: 12,
        color: "#666",
        marginTop: 4,
    },
    
    // Rating
    rating: {
        flexDirection: "row",
        alignItems: "center",
    },
    ratingText: {
        marginLeft: 5,
        fontSize: 14,
        color: "#f39c12",
        fontWeight: "bold",
    },
    
    // Price
    price: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#28a745",
    },
    priceOriginal: {
        fontSize: 14,
        color: "#999",
        textDecorationLine: "line-through",
    },
    priceFree: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#17a2b8",
    },
    
    // Level
    levelBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 4,
    },
    levelBeginner: {
        backgroundColor: "#28a745",
    },
    levelIntermediate: {
        backgroundColor: "#ffc107",
    },
    levelAdvanced: {
        backgroundColor: "#dc3545",
    },
    
    // Quiz
    questionCard: {
        backgroundColor: "#fff",
        borderRadius: 10,
        padding: 20,
        marginVertical: 10,
    },
    questionNumber: {
        fontSize: 14,
        color: "#666",
        marginBottom: 10,
    },
    questionText: {
        fontSize: 16,
        fontWeight: "500",
        color: "#333",
        marginBottom: 15,
    },
    answerOption: {
        flexDirection: "row",
        alignItems: "center",
        padding: 15,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        marginVertical: 5,
    },
    answerOptionSelected: {
        borderColor: "#417690",
        backgroundColor: "#f0f7ff",
    },
    answerOptionCorrect: {
        borderColor: "#28a745",
        backgroundColor: "#d4edda",
    },
    answerOptionIncorrect: {
        borderColor: "#dc3545",
        backgroundColor: "#f8d7da",
    },
    
    // Timer
    timer: {
        backgroundColor: "#417690",
        padding: 10,
        borderRadius: 8,
        alignItems: "center",
    },
    timerText: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "bold",
    },
    timerWarning: {
        backgroundColor: "#dc3545",
    },
    
    // Tab
    tabContainer: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#ddd",
    },
    tab: {
        flex: 1,
        paddingVertical: 15,
        alignItems: "center",
    },
    tabActive: {
        borderBottomWidth: 2,
        borderBottomColor: "#417690",
    },
    tabText: {
        color: "#666",
        fontSize: 14,
    },
    tabTextActive: {
        color: "#417690",
        fontWeight: "bold",
    },
    
    // Overlay
    overlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    
    // Divider
    divider: {
        height: 1,
        backgroundColor: "#eee",
        marginVertical: 10,
    },
    
    // Header
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 15,
        backgroundColor: "#417690",
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#fff",
    },
    
    // Auth screens
    authContainer: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 20,
    },
    logoContainer: {
        alignItems: "center",
        marginBottom: 30,
    },
    logo: {
        width: 100,
        height: 100,
    },
    appName: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#417690",
        marginTop: 10,
    },
    appSlogan: {
        fontSize: 14,
        color: "#666",
        marginTop: 5,
    },
    authForm: {
        backgroundColor: "#fff",
        borderRadius: 15,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    authTitle: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#333",
        textAlign: "center",
        marginBottom: 20,
    },
    authButton: {
        marginTop: 15,
        borderRadius: 25,
    },
    authFooter: {
        flexDirection: "row",
        justifyContent: "center",
        marginTop: 20,
    },
    linkText: {
        color: "#417690",
        fontWeight: "bold",
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: "#ddd",
    },
    dividerText: {
        marginHorizontal: 15,
        color: "#999",
    },
    socialButtons: {
        flexDirection: "row",
        justifyContent: "center",
        marginVertical: 15,
    },
    socialButton: {
        paddingHorizontal: 30,
        paddingVertical: 12,
        borderRadius: 25,
        marginHorizontal: 10,
    },
    
    // Avatar picker
    avatarPicker: {
        alignSelf: "center",
        marginVertical: 15,
    },
    avatarPreview: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },
    avatarPlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: "#f0f0f0",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#ddd",
        borderStyle: "dashed",
    },
    profileAvatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 3,
        borderColor: "#417690",
    },
    editAvatarIcon: {
        position: "absolute",
        bottom: 0,
        right: 0,
        backgroundColor: "#fff",
        borderRadius: 15,
        padding: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 2,
    },
    
    // Quiz attempt
    answerSelected: {
        borderColor: "#417690",
        backgroundColor: "#e3f2fd",
    },
    questionBubble: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#e0e0e0",
        justifyContent: "center",
        alignItems: "center",
        margin: 4,
    },
    questionAnswered: {
        backgroundColor: "#28a745",
    },
    questionCurrent: {
        backgroundColor: "#417690",
    },
    legendDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 5,
    },
    
    // Quiz result
    answerReview: {
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        marginTop: 8,
    },
    
    // Learning path
    pathItem: {
        backgroundColor: "#fff",
        padding: 10,
        borderRadius: 8,
        marginVertical: 5,
    },
    pathItemCompleted: {
        backgroundColor: "#f8f9fa",
    },
    pathItemNumber: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: "#417690",
        justifyContent: "center",
        alignItems: "center",
    },
    pathConnector: {
        marginLeft: 55,
        height: 20,
    },
    pathLine: {
        width: 2,
        height: "100%",
        backgroundColor: "#ddd",
        marginLeft: 14,
    },
    
    // Search
    searchResult: {
        backgroundColor: "#fff",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    popularItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
    },
    popularNumber: {
        width: 25,
        fontSize: 16,
        fontWeight: "bold",
        color: "#417690",
    },
    
    // Notifications
    notificationItem: {
        backgroundColor: "#fff",
        padding: 15,
    },
    notificationUnread: {
        backgroundColor: "#e3f2fd",
    },
    unreadDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: "#417690",
    },
    
    // Payment
    paymentMethod: {
        flexDirection: "row",
        alignItems: "center",
        padding: 15,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        marginVertical: 5,
    },
    paymentMethodSelected: {
        borderColor: "#417690",
        backgroundColor: "#e3f2fd",
    },
    
    // Chat
    chatItem: {
        backgroundColor: "#fff",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    chatAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    onlineDot: {
        position: "absolute",
        bottom: 2,
        right: 2,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: "#28a745",
        borderWidth: 2,
        borderColor: "#fff",
    },
    groupAvatarContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: "#e3f2fd",
        justifyContent: "center",
        alignItems: "center",
    },
    
    // Discussion
    smallAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    mediumAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    replyInputContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        padding: 10,
        borderTopWidth: 1,
        borderTopColor: "#ddd",
    },
    replyInput: {
        flex: 1,
        backgroundColor: "#f5f5f5",
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: 10,
        maxHeight: 100,
    },
    
    // FAB
    fab: {
        position: "absolute",
        margin: 16,
        right: 0,
        bottom: 0,
        backgroundColor: "#417690",
    },
});
