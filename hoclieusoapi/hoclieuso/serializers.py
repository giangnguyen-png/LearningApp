from rest_framework import serializers
from hoclieuso.models import (
    User, Subject, Topic, Document, Course, Lesson,
    Enrollment, Quiz, Question, Answer, QuizAttempt,
    Comment, Discussion, Rating, Payment, Notification
)


def get_full_url(request, file_field):
    if not file_field:
        return ''
    url = file_field.url
    if url.startswith('http://') or url.startswith('https://'):
        return url
    if request:
        return request.build_absolute_uri(url)
    return url


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 
                  'password', 'avatar', 'role', 'phone', 'date_joined']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User(**validated_data)
        user.set_password(user.password)
        user.save()
        return user

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        data['avatar'] = get_full_url(request, instance.avatar)
        return data


class SubjectSerializer(serializers.ModelSerializer):
    topic_count = serializers.SerializerMethodField()

    class Meta:
        model = Subject
        fields = ['id', 'name', 'description', 'image', 'active', 'topic_count']

    def get_topic_count(self, obj):
        return obj.topics.filter(active=True).count()

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        data['image'] = get_full_url(request, instance.image)
        return data


class TopicSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    document_count = serializers.SerializerMethodField()

    class Meta:
        model = Topic
        fields = ['id', 'name', 'subject', 'subject_name', 'level', 'active','document_count']

    def get_document_count(self, obj):
        return obj.documents.filter(active=True).count()


class DocumentSerializer(serializers.ModelSerializer):
    topic_name = serializers.CharField(source='topic.name', read_only=True)
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = ['id', 'title', 'description', 'content', 'document_type', 
                  'file', 'video_url', 'thumbnail', 'topic', 'topic_name',
                  'author', 'author_name', 'view_count', 'active', 'created_date']

    def get_author_name(self, obj):
        if obj.author:
            return f"{obj.author.first_name} {obj.author.last_name}".strip() or obj.author.username
        return ''

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        data['file'] = get_full_url(request, instance.file)
        data['thumbnail'] = get_full_url(request, instance.thumbnail)
        return data


class CourseSerializer(serializers.ModelSerializer):
    instructor_name = serializers.SerializerMethodField()
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    lesson_count = serializers.SerializerMethodField()
    student_count = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'image', 'subject', 'subject_name',
                  'instructor', 'instructor_name', 'price', 'is_free', 'active',
                  'lesson_count', 'student_count', 'created_date']

    def get_instructor_name(self, obj):
        if obj.instructor:
            return f"{obj.instructor.first_name} {obj.instructor.last_name}".strip() or obj.instructor.username
        return ''

    def get_lesson_count(self, obj):
        return obj.lessons.filter(active=True).count()

    def get_student_count(self, obj):
        return obj.enrollments.filter(status='active').count()

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        data['image'] = get_full_url(request, instance.image)
        return data


class LessonSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)

    class Meta:
        model = Lesson
        fields = ['id', 'title', 'content', 'video_url', 'file', 'course',
                  'course_title', 'order', 'active', 'created_date']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        data['file'] = get_full_url(request, instance.file)
        return data



class EnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    course_title = serializers.CharField(source='course.title', read_only=True)
    course_info = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = ['id', 'student', 'student_name', 'course', 'course_title',
                  'course_info', 'status', 'progress', 'enrolled_date']

    def get_student_name(self, obj):
        return obj.student.username

    def get_course_info(self, obj):
        course = obj.course
        request = self.context.get('request')
        image_url = ''
        if course.image:
            url = course.image.url
            if url.startswith('http://') or url.startswith('https://'):
                image_url = url
            elif request:
                image_url = request.build_absolute_uri(url)
            else:
                image_url = url
        
        return {
            'id': course.id,
            'title': course.title,
            'description': course.description,
            'image': image_url,
            'subject_name': course.subject.name if course.subject else '',
            'instructor_name': f"{course.instructor.first_name} {course.instructor.last_name}".strip() if course.instructor else '',
            'price': str(course.price),
            'is_free': course.is_free,
            'lesson_count': course.lessons.filter(active=True).count(),
            'student_count': course.enrollments.filter(status='active').count(),
        }


class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ['id', 'answer_text', 'is_correct']


class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'question_text', 'question_type', 'points', 'order', 'answers']


class QuizSerializer(serializers.ModelSerializer):
    question_count = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'course', 'topic',
                  'time_limit', 'pass_score', 'question_count', 'active']

    def get_question_count(self, obj):
        return obj.questions.count()


class QuizDetailSerializer(QuizSerializer):
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta(QuizSerializer.Meta):
        fields = QuizSerializer.Meta.fields + ['questions']


class QuizAttemptSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)

    class Meta:
        model = QuizAttempt
        fields = ['id', 'student', 'quiz', 'quiz_title', 'score',
                  'is_passed', 'started_at', 'completed_at']



class CommentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    user_avatar = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'user', 'user_name', 'user_avatar', 'content',
                  'document', 'lesson', 'created_date']

    def get_user_avatar(self, obj):
        return obj.user.avatar.url if obj.user.avatar else ''


class DiscussionSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)

    class Meta:
        model = Discussion
        fields = ['id', 'title', 'content', 'author', 'author_name',
                  'course', 'created_date']


class RatingSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Rating
        fields = ['id', 'user', 'user_name', 'course', 'rating', 'review', 'created_date']



class PaymentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    course_title = serializers.CharField(source='course.title', read_only=True)

    class Meta:
        model = Payment
        fields = ['id', 'user', 'user_name', 'course', 'course_title',
                  'amount', 'payment_method', 'status', 'transaction_id',
                  'created_date', 'payment_date']


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'is_read', 'created_date']
