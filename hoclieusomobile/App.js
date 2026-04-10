import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Icon, PaperProvider, DefaultTheme } from "react-native-paper";
import { useContext, useReducer, useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";


import { MyUserContext, MyDispatchContext } from "./utils/contexts/MyContext";
import MyUserReducer from "./utils/reducers/MyUserReducer";


import Home from "./screens/Home/Home";
import SubjectDetail from "./screens/Home/SubjectDetail";
import DocumentDetail from "./screens/Home/DocumentDetail";

import Courses from "./screens/Course/Courses";
import CourseDetail from "./screens/Course/CourseDetail";
import LessonDetail from "./screens/Course/LessonDetail";

import Quiz from "./screens/Quiz/Quiz";
import QuizAttempt from "./screens/Quiz/QuizAttempt";
import QuizResult from "./screens/Quiz/QuizResult";

import Login from "./screens/User/Login";
import Register from "./screens/User/Register";
import Profile from "./screens/User/Profile";

import Notifications from "./screens/Other/Notifications";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();


const theme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        primary: '#1976d2',
        secondary: '#ff9800',
        background: '#f5f5f5',
    },
};


const TabNavigator = () => {
    const user = useContext(MyUserContext);

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: '#1976d2',
                tabBarInactiveTintColor: '#666',
                tabBarStyle: {
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 5,
                },
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;
                    switch (route.name) {
                        case 'Trang chủ':
                            iconName = focused ? 'home' : 'home-outline';
                            break;
                        case 'Khóa học':
                            iconName = focused ? 'school' : 'school-outline';
                            break;
                        case 'Kiểm tra':
                            iconName = focused ? 'clipboard-text' : 'clipboard-text-outline';
                            break;
                        case 'Tài khoản':
                            iconName = focused ? 'account' : 'account-outline';
                            break;
                    }
                    return <Icon source={iconName} size={26} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Trang chủ" component={HomeStack} />
            <Tab.Screen name="Khóa học" component={CourseStack} />
            <Tab.Screen name="Kiểm tra" component={QuizStack} />
            <Tab.Screen 
                name="Tài khoản" 
                component={user ? ProfileStack : AuthStack} 
            />
        </Tab.Navigator>
    );
};


const HomeStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="HomeScreen" component={Home} />
        <Stack.Screen name="SubjectDetail" component={SubjectDetail} />
        <Stack.Screen name="DocumentDetail" component={DocumentDetail} />
    </Stack.Navigator>
);


const CourseStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="CoursesScreen" component={Courses} />
        <Stack.Screen name="CourseDetail" component={CourseDetail} />
        <Stack.Screen name="LessonDetail" component={LessonDetail} />
    </Stack.Navigator>
);

const QuizStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="QuizScreen" component={Quiz} />
        <Stack.Screen name="QuizAttempt" component={QuizAttempt} />
        <Stack.Screen name="QuizResult" component={QuizResult} />
    </Stack.Navigator>
);


const AuthStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Register" component={Register} />
    </Stack.Navigator>
);


const ProfileStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ProfileScreen" component={Profile} />
        <Stack.Screen name="Notifications" component={Notifications} />
    </Stack.Navigator>
);


export default function App() {
    const [user, dispatch] = useReducer(MyUserReducer, null);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        const checkToken = async () => {
            try {
                const token = await AsyncStorage.getItem('token');
                const userData = await AsyncStorage.getItem('user');
                if (token && userData) {
                    dispatch({ type: 'login', payload: JSON.parse(userData) });
                }
            } catch (e) {
                console.log('Error checking token:', e);
            } finally {
                setLoading(false);
            }
        };
        checkToken();
    }, []);

    if (loading) {
        return null; 
    }

    return (
        <PaperProvider theme={theme}>
            <MyUserContext.Provider value={user}>
                <MyDispatchContext.Provider value={dispatch}>
                    <NavigationContainer>
                        <StatusBar style="auto" />
                        <TabNavigator />
                    </NavigationContainer>
                </MyDispatchContext.Provider>
            </MyUserContext.Provider>
        </PaperProvider>
    );
}
