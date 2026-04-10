from rest_framework import viewsets, generics, permissions, status, parsers
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from django.utils import timezone

from hoclieuso.models import (
    User, Subject, Topic, Document, Course, Lesson,
    Enrollment, Quiz, Question, Answer, QuizAttempt,
    Comment, Discussion, Rating, Payment, Notification
)
from hoclieuso import serializers, paginators, perms



class UserViewSet(viewsets.ViewSet, generics.CreateAPIView):
    queryset = User.objects.filter(is_active=True)
    serializer_class = serializers.UserSerializer
    parser_classes = [parsers.MultiPartParser, parsers.JSONParser]

    def get_permissions(self):
        if self.action in ['create']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    @action(methods=['get', 'patch'], url_path='current-user', detail=False)
    def get_current_user(self, request):
        user = request.user
        if request.method == 'PATCH':
            for k, v in request.data.items():
                if k in ['first_name', 'last_name', 'email', 'phone']:
                    setattr(user, k, v)
            if 'avatar' in request.FILES:
                user.avatar = request.FILES['avatar']
            user.save()
        return Response(serializers.UserSerializer(user).data)

    @action(methods=['get'], url_path='my-courses', detail=False)
    def get_my_courses(self, request):
        enrollments = Enrollment.objects.filter(student=request.user)
        return Response(serializers.EnrollmentSerializer(enrollments, many=True).data)

    @action(methods=['get'], url_path='my-notifications', detail=False)
    def get_notifications(self, request):
        notifications = Notification.objects.filter(user=request.user)[:20]
        return Response(serializers.NotificationSerializer(notifications, many=True).data)



class SubjectViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    queryset = Subject.objects.filter(active=True)
    serializer_class = serializers.SubjectSerializer

    @action(methods=['get'], url_path='topics', detail=True)
    def get_topics(self, request, pk=None):
        topics = Topic.objects.filter(subject_id=pk, active=True)
        return Response(serializers.TopicSerializer(topics, many=True).data)



class TopicViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    queryset = Topic.objects.filter(active=True)
    serializer_class = serializers.TopicSerializer

    @action(methods=['get'], url_path='documents', detail=True)
    def get_documents(self, request, pk=None):
        docs = Document.objects.filter(topic_id=pk, active=True)
        return Response(serializers.DocumentSerializer(docs, many=True, context={'request': request}).data)



class DocumentViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    queryset = Document.objects.filter(active=True)
    serializer_class = serializers.DocumentSerializer
    pagination_class = paginators.ItemPaginator

    def get_queryset(self):
        q = self.queryset
        kw = self.request.query_params.get('q')
        if kw:
            q = q.filter(Q(title__icontains=kw) | Q(description__icontains=kw))
        doc_type = self.request.query_params.get('type')
        if doc_type:
            q = q.filter(document_type=doc_type)
        topic = self.request.query_params.get('topic')
        if topic:
            q = q.filter(topic_id=topic)
        return q

    def retrieve(self, request, *args, **kwargs):
        doc = self.get_object()
        doc.view_count += 1
        doc.save()
        return Response(serializers.DocumentSerializer(doc, context={'request': request}).data)

    @action(methods=['get'], url_path='comments', detail=True)
    def get_comments(self, request, pk=None):
        comments = Comment.objects.filter(document_id=pk)
        return Response(serializers.CommentSerializer(comments, many=True).data)

    @action(methods=['post'], url_path='add-comment', detail=True)
    def add_comment(self, request, pk=None):
        doc = self.get_object()
        comment = Comment.objects.create(
            user=request.user,
            document=doc,
            content=request.data.get('content')
        )
        return Response(serializers.CommentSerializer(comment).data)



class CourseViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    queryset = Course.objects.filter(active=True)
    serializer_class = serializers.CourseSerializer
    pagination_class = paginators.ItemPaginator

    def get_queryset(self):
        q = self.queryset
        kw = self.request.query_params.get('q')
        if kw:
            q = q.filter(Q(title__icontains=kw) | Q(description__icontains=kw))
        subject = self.request.query_params.get('subject')
        if subject:
            q = q.filter(subject_id=subject)
        return q

    @action(methods=['get'], url_path='lessons', detail=True)
    def get_lessons(self, request, pk=None):
        lessons = Lesson.objects.filter(course_id=pk, active=True)
        return Response(serializers.LessonSerializer(lessons, many=True).data)

    @action(methods=['post'], url_path='enroll', detail=True)
    def enroll(self, request, pk=None):
        course = self.get_object()
        enrollment, created = Enrollment.objects.get_or_create(
            student=request.user,
            course=course,
            defaults={'status': 'active' if course.is_free else 'pending'}
        )
        if not created:
            return Response({'error': 'Đã đăng ký khóa học này'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializers.EnrollmentSerializer(enrollment).data)

    @action(methods=['get'], url_path='quizzes', detail=True)
    def get_quizzes(self, request, pk=None):
        quizzes = Quiz.objects.filter(course_id=pk, active=True)
        return Response(serializers.QuizSerializer(quizzes, many=True).data)

    @action(methods=['get'], url_path='ratings', detail=True)
    def get_ratings(self, request, pk=None):
        ratings = Rating.objects.filter(course_id=pk)
        return Response(serializers.RatingSerializer(ratings, many=True).data)

    @action(methods=['post'], url_path='rate', detail=True)
    def rate(self, request, pk=None):
        course = self.get_object()
        rating, _ = Rating.objects.update_or_create(
            user=request.user,
            course=course,
            defaults={
                'rating': request.data.get('rating'),
                'review': request.data.get('review', '')
            }
        )
        return Response(serializers.RatingSerializer(rating).data)


class LessonViewSet(viewsets.ViewSet, generics.RetrieveAPIView):
    queryset = Lesson.objects.filter(active=True)
    serializer_class = serializers.LessonSerializer

    @action(methods=['get'], url_path='comments', detail=True)
    def get_comments(self, request, pk=None):
        comments = Comment.objects.filter(lesson_id=pk)
        return Response(serializers.CommentSerializer(comments, many=True).data)

    @action(methods=['post'], url_path='add-comment', detail=True)
    def add_comment(self, request, pk=None):
        lesson = self.get_object()
        comment = Comment.objects.create(
            user=request.user,
            lesson=lesson,
            content=request.data.get('content')
        )
        return Response(serializers.CommentSerializer(comment).data)



class QuizViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    queryset = Quiz.objects.filter(active=True)
    serializer_class = serializers.QuizSerializer

    def retrieve(self, request, *args, **kwargs):
        quiz = self.get_object()
        return Response(serializers.QuizDetailSerializer(quiz).data)

    @action(methods=['post'], url_path='submit', detail=True)
    def submit(self, request, pk=None):
        quiz = self.get_object()
        answers = request.data.get('answers', {})  # {question_id: [answer_ids]}

        total_points = 0
        earned_points = 0
        
        for question in quiz.questions.all():
            total_points += question.points
            submitted = answers.get(str(question.id), [])
            correct = list(question.answers.filter(is_correct=True).values_list('id', flat=True))
            
            if set(submitted) == set(correct):
                earned_points += question.points
        
        score = (earned_points / total_points * 100) if total_points > 0 else 0
        
        attempt = QuizAttempt.objects.create(
            student=request.user,
            quiz=quiz,
            score=score,
            is_passed=score >= quiz.pass_score,
            completed_at=timezone.now()
        )
        
        return Response(serializers.QuizAttemptSerializer(attempt).data)

    @action(methods=['get'], url_path='history', detail=True)
    def history(self, request, pk=None):
        """Lịch sử làm bài"""
        attempts = QuizAttempt.objects.filter(quiz_id=pk, student=request.user)
        return Response(serializers.QuizAttemptSerializer(attempts, many=True).data)



class DiscussionViewSet(viewsets.ViewSet, generics.ListCreateAPIView, generics.RetrieveAPIView):
    """API cho Thảo luận"""
    queryset = Discussion.objects.all()
    serializer_class = serializers.DiscussionSerializer



class PaymentViewSet(viewsets.ViewSet, generics.CreateAPIView):
    queryset = Payment.objects.all()
    serializer_class = serializers.PaymentSerializer


