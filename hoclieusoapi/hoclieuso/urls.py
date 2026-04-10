from django.urls import path, include
from rest_framework.routers import DefaultRouter
from hoclieuso import views

router = DefaultRouter()


router.register('users', views.UserViewSet, basename='user')
router.register('subjects', views.SubjectViewSet, basename='subject')
router.register('topics', views.TopicViewSet, basename='topic')
router.register('documents', views.DocumentViewSet, basename='document')
router.register('courses', views.CourseViewSet, basename='course')
router.register('lessons', views.LessonViewSet, basename='lesson')
router.register('quizzes', views.QuizViewSet, basename='quiz')
router.register('discussions', views.DiscussionViewSet, basename='discussion')
router.register('payments', views.PaymentViewSet, basename='payment')

urlpatterns = [
    path('', include(router.urls)),
]
