import axios from "axios";


const BASE_URL = 'http://10.17.48.183:8000/';

export const endpoints = {
    'register': '/users/',
    'login': '/api/token/', 
    'refresh_token': '/api/token/refresh/',
    'current_user': '/users/current-user/',
    'my_courses': '/users/my-courses/',
    'my_notifications': '/users/my-notifications/',
    
   
    'subjects': '/subjects/',
    'subject_detail': (id) => `/subjects/${id}/`,
    'subject_topics': (id) => `/subjects/${id}/topics/`,
    
    'topics': '/topics/',
    'topic_detail': (id) => `/topics/${id}/`,
    'topic_documents': (id) => `/topics/${id}/documents/`,
    
   
    'documents': '/documents/',
    'document_detail': (id) => `/documents/${id}/`,
    'document_comments': (id) => `/documents/${id}/comments/`,
    'document_add_comment': (id) => `/documents/${id}/add-comment/`,
    
 
    'courses': '/courses/',
    'course_detail': (id) => `/courses/${id}/`,
    'course_lessons': (id) => `/courses/${id}/lessons/`,
    'course_enroll': (id) => `/courses/${id}/enroll/`,
    'course_quizzes': (id) => `/courses/${id}/quizzes/`,
    'course_ratings': (id) => `/courses/${id}/ratings/`,
    'course_rate': (id) => `/courses/${id}/rate/`,
    'course_discussions': (id) => `/courses/${id}/discussions/`,
    

    'lesson_detail': (id) => `/lessons/${id}/`,
    'lesson_comments': (id) => `/lessons/${id}/comments/`,
    'lesson_add_comment': (id) => `/lessons/${id}/add-comment/`,
    
    
    'quizzes': '/quizzes/',
    'quiz_detail': (id) => `/quizzes/${id}/`,
    'quiz_submit': (id) => `/quizzes/${id}/submit/`,
    'quiz_history': (id) => `/quizzes/${id}/history/`,
    
    
    'discussions': '/discussions/',
    'discussion_detail': (id) => `/discussions/${id}/`,
    
 
    'payments': '/payments/',
    'my_payments': '/payments/my-payments/',
    'payment_confirm': (id) => `/payments/${id}/confirm/`,
};


const Apis = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});


export const authApis = (token) => {
    return axios.create({
        baseURL: BASE_URL,
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        }
    });
};

export default Apis;
