from django.contrib import admin
from .models import (
    User, Subject, Topic, Document, Course, Lesson, Enrollment,
    Quiz, Question, Answer, QuizAttempt, Comment, Discussion, 
    Rating, Payment, Notification
)
from django.urls import path
from django.shortcuts import render
from django.db.models import Count, Avg
from django.contrib.admin.views.decorators import staff_member_required



class TopicInline(admin.TabularInline):
    model = Topic
    extra = 1
    fields = ['name', 'level', 'active']


class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 1
    fields = ['title', 'order', 'video_url', 'active']


class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1
    fields = ['question_text', 'question_type', 'points', 'order']


class AnswerInline(admin.TabularInline):
    model = Answer
    extra = 4
    fields = ['answer_text', 'is_correct']



@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'role', 'phone', 'is_active', 'date_joined']
    list_display_links = ['username', 'email']
    list_filter = ['role', 'is_active']
    search_fields = ['username', 'email', 'phone']
    list_editable = ['role', 'is_active']
    

    exclude = ['groups', 'user_permissions', 'password']
    
    fieldsets = (
        ('Thông tin tài khoản', {
            'fields': ('username', 'email'),
            'description': ''
        }),
        ('Thông tin cá nhân', {
            'fields': ('first_name', 'last_name', 'avatar', 'phone')
        }),
        ('Phân quyền', {
            'fields': ('role', 'is_active', 'is_staff', 'is_superuser')
        }),
        ('Thời gian', {
            'fields': ('last_login', 'date_joined'),
            'classes': ('collapse',)
        }),
    )
    readonly_fields = ['last_login', 'date_joined']


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ['name', 'topic_count', 'active', 'created_date']
    list_display_links = ['name']
    list_filter = ['active']
    search_fields = ['name']
    inlines = [TopicInline]
    
    def topic_count(self, obj):
        return obj.topics.count()
    topic_count.short_description = 'Số chủ đề'


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ['name', 'subject', 'level', 'document_count', 'active']
    list_display_links = ['name']
    list_filter = ['subject', 'level', 'active']
    search_fields = ['name']
    
    def document_count(self, obj):
        return obj.documents.count()
    document_count.short_description = 'Số tài liệu'


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'document_type', 'topic', 'author', 'view_count', 'active', 'created_date']
    list_display_links = ['title']
    list_filter = ['document_type', 'topic__subject', 'active']
    search_fields = ['title', 'description']
    list_editable = ['active']
    readonly_fields = ['view_count', 'created_date', 'updated_date']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.role == 'lecturer':
            return qs.filter(author=request.user)
        return qs
    
    def save_model(self, request, obj, form, change):
        if not obj.pk and not obj.author:
            obj.author = request.user
        super().save_model(request, obj, form, change)
    
    fieldsets = (
        ('Thông tin cơ bản', {
            'fields': ('title', 'description', 'document_type', 'topic', 'author')
        }),
        ('Nội dung', {
            'fields': ('content', 'file', 'video_url', 'thumbnail')
        }),
        ('Thống kê', {
            'fields': ('view_count', 'active', 'created_date', 'updated_date')
        }),
    )


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ['title', 'subject', 'instructor', 'price_display', 'is_free', 'enrollment_count', 'active']
    list_display_links = ['title']
    list_filter = ['subject', 'is_free', 'active']
    search_fields = ['title', 'description']
    inlines = [LessonInline]
    list_editable = ['is_free', 'active']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.role == 'lecturer':
            return qs.filter(instructor=request.user)
        return qs
    
    def save_model(self, request, obj, form, change):
        if not obj.pk and not obj.instructor:
            obj.instructor = request.user
        super().save_model(request, obj, form, change)
    
    def price_display(self, obj):
        if obj.is_free:
            return 'Miễn phí'
        return f'{obj.price:,.0f}đ'
    price_display.short_description = 'Học phí'
    
    def enrollment_count(self, obj):
        return obj.enrollments.count()
    enrollment_count.short_description = 'Học viên'


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'order', 'active']
    list_display_links = ['title']
    list_filter = ['course', 'active']
    search_fields = ['title']
    list_editable = ['order', 'active']


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['student', 'course', 'status', 'progress', 'enrolled_date']
    list_display_links = ['student', 'course']
    list_filter = ['status', 'course']
    search_fields = ['student__username', 'course__title']
    list_editable = ['status', 'progress']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.role == 'lecturer':
            return qs.filter(course__instructor=request.user)
        return qs


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'topic', 'time_limit', 'pass_score', 'question_count', 'active']
    list_display_links = ['title']
    list_filter = ['active', 'course']
    search_fields = ['title']
    inlines = [QuestionInline]
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.role == 'lecturer':
            from django.db.models import Q
            return qs.filter(
                Q(course__instructor=request.user) | Q(course__isnull=True)
            )
        return qs
    
    def question_count(self, obj):
        return obj.questions.count()
    question_count.short_description = 'Số câu hỏi'


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['question_text_short', 'quiz', 'question_type', 'points', 'order']
    list_display_links = ['question_text_short']
    list_filter = ['quiz', 'question_type']
    search_fields = ['question_text']
    inlines = [AnswerInline]
    
    def question_text_short(self, obj):
        return obj.question_text[:50] + '...' if len(obj.question_text) > 50 else obj.question_text
    question_text_short.short_description = 'Câu hỏi'


@admin.register(Answer)
class AnswerAdmin(admin.ModelAdmin):
    list_display = ['answer_text_short', 'question', 'is_correct']
    list_display_links = ['answer_text_short']
    list_filter = ['is_correct', 'question__quiz']
    list_editable = ['is_correct']
    
    def answer_text_short(self, obj):
        return obj.answer_text[:50] + '...' if len(obj.answer_text) > 50 else obj.answer_text
    answer_text_short.short_description = 'Đáp án'


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ['student', 'quiz', 'score', 'is_passed', 'started_at', 'completed_at']
    list_display_links = ['student', 'quiz']
    list_filter = ['is_passed', 'quiz']
    search_fields = ['student__username', 'quiz__title']


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['user', 'content_short', 'document', 'lesson', 'created_date']
    list_display_links = ['user', 'content_short']
    list_filter = ['created_date']
    search_fields = ['user__username', 'content']
    
    def content_short(self, obj):
        return obj.content[:50] + '...' if len(obj.content) > 50 else obj.content
    content_short.short_description = 'Nội dung'


@admin.register(Discussion)
class DiscussionAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'course', 'created_date']
    list_display_links = ['title']
    list_filter = ['course', 'created_date']
    search_fields = ['title', 'content']


@admin.register(Rating)
class RatingAdmin(admin.ModelAdmin):
    list_display = ['user', 'course', 'rating', 'created_date']
    list_display_links = ['user', 'course']
    list_filter = ['rating', 'course']


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['user', 'course', 'amount_display', 'payment_method', 'status', 'created_date']
    list_display_links = ['user', 'course']
    list_filter = ['status', 'payment_method', 'created_date']
    search_fields = ['user__username', 'transaction_id']
    list_editable = ['status']
    readonly_fields = ['created_date']
    
    def amount_display(self, obj):
        return f'{obj.amount:,.0f}đ'
    amount_display.short_description = 'Số tiền'


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['title', 'user', 'is_read', 'created_date']
    list_display_links = ['title', 'user']
    list_filter = ['is_read', 'created_date']
    search_fields = ['title', 'user__username']
    list_editable = ['is_read']

@staff_member_required
def admin_stats_view(request):
    user_stats = {
        'total': User.objects.filter(is_active=True).count(),
        'students': User.objects.filter(role='student', is_active=True).count(),
        'lecturers': User.objects.filter(role='lecturer', is_active=True).count(),
    }

    course_stats = {
        'total': Course.objects.filter(active=True).count(),
        'free': Course.objects.filter(is_free=True, active=True).count(),
        'paid': Course.objects.filter(is_free=False, active=True).count(),
    }

    top_courses = Course.objects.annotate(
        student_count=Count('enrollments'),
        avg_rating=Avg('ratings__rating')
    ).order_by('-student_count')[:10]

    top_documents = Document.objects.filter(active=True).order_by('-view_count')[:10]

    return render(request, 'admin/stats.html', {
        'user_stats': user_stats,
        'course_stats': course_stats,
        'top_courses': top_courses,
        'top_documents': top_documents,
    })


def get_admin_urls(original_get_urls):
    def get_urls():
        urls = original_get_urls()
        custom_urls = [
            path(
                'stats/',
                admin.site.admin_view(admin_stats_view),
                name='admin-stats'
            ),
        ]
        return custom_urls + urls
    return get_urls

admin.site.get_urls = get_admin_urls(admin.site.get_urls)


admin.site.site_header = '📚 HỌC LIỆU SỐ - Quản trị'
admin.site.site_title = 'Học Liệu Số Admin'
admin.site.index_title = 'Bảng điều khiển'
