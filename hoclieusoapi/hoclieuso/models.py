from django.db import models
from django.contrib.auth.models import AbstractUser
from ckeditor.fields import RichTextField
from cloudinary_storage.storage import MediaCloudinaryStorage


class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = 'student', 'Sinh viên'
        LECTURER = 'lecturer', 'Giảng viên'
        ADMIN = 'admin', 'Quản trị viên'
    
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True, verbose_name='Ảnh đại diện')
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.STUDENT, verbose_name='Vai trò')
    phone = models.CharField(max_length=15, null=True, blank=True, verbose_name='Số điện thoại')
    
    class Meta:
        verbose_name = 'Người dùng'
        verbose_name_plural = 'Người dùng'
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
    
    def save(self, *args, **kwargs):
        is_new = not self.pk
        
        if self.role in [self.Role.LECTURER, self.Role.ADMIN]:
            self.is_staff = True
        if self.role == self.Role.ADMIN:
            self.is_superuser = True
        
        super().save(*args, **kwargs)

        if is_new and self.role == self.Role.LECTURER:
            from django.contrib.auth.models import Permission

            models_list = ['document', 'course', 'lesson', 'enrollment', 
                          'quiz', 'question', 'answer', 'quizattempt',
                          'comment', 'discussion', 'subject', 'topic']
            
            permissions = Permission.objects.filter(
                content_type__model__in=models_list
            )
            self.user_permissions.set(permissions)


class Subject(models.Model):
    """Môn học: Toán, Lý, Hóa, Lập trình..."""
    name = models.CharField(max_length=100, unique=True, verbose_name='Tên môn học')
    description = models.TextField(null=True, blank=True, verbose_name='Mô tả')
    image = models.ImageField(upload_to='subjects/', null=True, blank=True, verbose_name='Hình ảnh')
    active = models.BooleanField(default=True, verbose_name='Hoạt động')
    created_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Môn học'
        verbose_name_plural = 'Môn học'
    
    def __str__(self):
        return self.name


class Topic(models.Model):
    class Level(models.TextChoices):
        BEGINNER = 'beginner', 'Cơ bản'
        INTERMEDIATE = 'intermediate', 'Trung bình'
        ADVANCED = 'advanced', 'Nâng cao'
    
    name = models.CharField(max_length=200, verbose_name='Tên chủ đề')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='topics', verbose_name='Môn học')
    level = models.CharField(max_length=20, choices=Level.choices, default=Level.BEGINNER, verbose_name='Cấp độ')
    active = models.BooleanField(default=True, verbose_name='Hoạt động')
    created_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Chủ đề'
        verbose_name_plural = 'Chủ đề'
    
    def __str__(self):
        return f"{self.subject.name} - {self.name}"



class Document(models.Model):
    class DocumentType(models.TextChoices):
        TEXTBOOK = 'textbook', 'Giáo trình'
        LECTURE = 'lecture', 'Bài giảng'
        SLIDE = 'slide', 'Slide'
        VIDEO = 'video', 'Video'
        REFERENCE = 'reference', 'Tài liệu tham khảo'
    
    title = models.CharField(max_length=255, verbose_name='Tiêu đề')
    description = models.TextField(null=True, blank=True, verbose_name='Mô tả')
    content = RichTextField(null=True, blank=True, verbose_name='Nội dung')
    document_type = models.CharField(max_length=20, choices=DocumentType.choices, verbose_name='Loại tài liệu')
    file = models.FileField(upload_to='documents/', null=True, blank=True, verbose_name='File đính kèm')
    video_url = models.URLField(null=True, blank=True, verbose_name='Link video')
    thumbnail = models.ImageField(upload_to='thumbnails/', null=True, blank=True, verbose_name='Ảnh bìa')
    
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='documents', verbose_name='Chủ đề')
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='documents', verbose_name='Tác giả')
    
    view_count = models.PositiveIntegerField(default=0, verbose_name='Lượt xem')
    active = models.BooleanField(default=True, verbose_name='Hoạt động')
    created_date = models.DateTimeField(auto_now_add=True)
    updated_date = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Tài liệu'
        verbose_name_plural = 'Tài liệu'
        ordering = ['-created_date']
    
    def __str__(self):
        return self.title



class Course(models.Model):
    title = models.CharField(max_length=255, verbose_name='Tên khóa học')
    description = models.TextField(verbose_name='Mô tả')
    image = models.ImageField(upload_to='courses/', null=True, blank=True, verbose_name='Ảnh bìa', storage=MediaCloudinaryStorage())
    
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='courses', verbose_name='Môn học')
    instructor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='courses', verbose_name='Giảng viên')
    
    price = models.DecimalField(max_digits=12, decimal_places=0, default=0, verbose_name='Học phí (VNĐ)')
    is_free = models.BooleanField(default=True, verbose_name='Miễn phí')
    
    active = models.BooleanField(default=True, verbose_name='Hoạt động')
    created_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Khóa học'
        verbose_name_plural = 'Khóa học'
    
    def __str__(self):
        return self.title


class Lesson(models.Model):
    title = models.CharField(max_length=255, verbose_name='Tên bài học')
    content = RichTextField(null=True, blank=True, verbose_name='Nội dung')
    video_url = models.URLField(null=True, blank=True, verbose_name='Link video')
    file = models.FileField(upload_to='lessons/', null=True, blank=True, verbose_name='File đính kèm')
    
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='lessons', verbose_name='Khóa học')
    order = models.PositiveIntegerField(default=0, verbose_name='Thứ tự')
    
    active = models.BooleanField(default=True, verbose_name='Hoạt động')
    created_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Bài học'
        verbose_name_plural = 'Bài học'
        ordering = ['order']
    
    def __str__(self):
        return f"{self.course.title} - {self.title}"


class Enrollment(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Chờ xử lý'
        ACTIVE = 'active', 'Đang học'
        COMPLETED = 'completed', 'Hoàn thành'
    
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='enrollments', verbose_name='Sinh viên')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='enrollments', verbose_name='Khóa học')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, verbose_name='Trạng thái')
    progress = models.PositiveIntegerField(default=0, verbose_name='Tiến độ (%)')
    enrolled_date = models.DateTimeField(auto_now_add=True, verbose_name='Ngày đăng ký')
    
    class Meta:
        verbose_name = 'Đăng ký học'
        verbose_name_plural = 'Đăng ký học'
        unique_together = ('student', 'course')
    
    def __str__(self):
        return f"{self.student.username} - {self.course.title}"



class Quiz(models.Model):
    title = models.CharField(max_length=255, verbose_name='Tên bài kiểm tra')
    description = models.TextField(null=True, blank=True, verbose_name='Mô tả')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, null=True, blank=True, related_name='quizzes', verbose_name='Khóa học')
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='quizzes', verbose_name='Chủ đề')
    
    time_limit = models.PositiveIntegerField(null=True, blank=True, verbose_name='Thời gian (phút)')
    pass_score = models.PositiveIntegerField(default=50, verbose_name='Điểm đạt (%)')
    
    active = models.BooleanField(default=True, verbose_name='Hoạt động')
    created_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Bài kiểm tra'
        verbose_name_plural = 'Bài kiểm tra'
    
    def __str__(self):
        return self.title


class Question(models.Model):
    class QuestionType(models.TextChoices):
        SINGLE = 'single', 'Chọn 1 đáp án'
        MULTIPLE = 'multiple', 'Chọn nhiều đáp án'
        TRUE_FALSE = 'true_false', 'Đúng/Sai'
    
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions', verbose_name='Bài kiểm tra')
    question_text = models.TextField(verbose_name='Câu hỏi')
    question_type = models.CharField(max_length=20, choices=QuestionType.choices, default=QuestionType.SINGLE, verbose_name='Loại câu hỏi')
    points = models.PositiveIntegerField(default=1, verbose_name='Điểm')
    order = models.PositiveIntegerField(default=0, verbose_name='Thứ tự')
    
    class Meta:
        verbose_name = 'Câu hỏi'
        verbose_name_plural = 'Câu hỏi'
        ordering = ['order']
    
    def __str__(self):
        return f"Câu {self.order}: {self.question_text[:50]}"


class Answer(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='answers', verbose_name='Câu hỏi')
    answer_text = models.TextField(verbose_name='Nội dung đáp án')
    is_correct = models.BooleanField(default=False, verbose_name='Đáp án đúng')
    
    class Meta:
        verbose_name = 'Đáp án'
        verbose_name_plural = 'Đáp án'
    
    def __str__(self):
        return f"{self.answer_text[:30]} - {'✓' if self.is_correct else '✗'}"


class QuizAttempt(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='quiz_attempts', verbose_name='Sinh viên')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='attempts', verbose_name='Bài kiểm tra')
    score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, verbose_name='Điểm')
    is_passed = models.BooleanField(default=False, verbose_name='Đạt')
    started_at = models.DateTimeField(auto_now_add=True, verbose_name='Bắt đầu')
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name='Hoàn thành')
    
    class Meta:
        verbose_name = 'Lịch sử làm bài'
        verbose_name_plural = 'Lịch sử làm bài'
    
    def __str__(self):
        return f"{self.student.username} - {self.quiz.title} - {self.score}đ"


class Comment(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='comments', verbose_name='Người bình luận')
    content = models.TextField(verbose_name='Nội dung')
    
    document = models.ForeignKey(Document, on_delete=models.CASCADE, null=True, blank=True, related_name='comments', verbose_name='Tài liệu')
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, null=True, blank=True, related_name='comments', verbose_name='Bài học')
    
    created_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Bình luận'
        verbose_name_plural = 'Bình luận'
        ordering = ['-created_date']
    
    def __str__(self):
        return f"{self.user.username}: {self.content[:50]}"


class Discussion(models.Model):
    title = models.CharField(max_length=255, verbose_name='Tiêu đề')
    content = RichTextField(verbose_name='Nội dung')
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='discussions', verbose_name='Tác giả')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, null=True, blank=True, related_name='discussions', verbose_name='Khóa học')
    
    created_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Thảo luận'
        verbose_name_plural = 'Thảo luận'
        ordering = ['-created_date']

    def __str__(self):
        return self.title


class Rating(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ratings', verbose_name='Người đánh giá')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='ratings', verbose_name='Khóa học')
    rating = models.PositiveIntegerField(choices=[(i, f'{i} sao') for i in range(1, 6)], verbose_name='Số sao')
    review = models.TextField(null=True, blank=True, verbose_name='Nhận xét')
    created_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Đánh giá'
        verbose_name_plural = 'Đánh giá'
        unique_together = ('user', 'course')
    
    def __str__(self):
        return f"{self.user.username} - {self.course.title} - {self.rating}⭐"


class Payment(models.Model):
    class PaymentMethod(models.TextChoices):
        MOMO = 'momo', 'MoMo'
        VNPAY = 'vnpay', 'VNPay'
        BANK = 'bank', 'Chuyển khoản'
    
    class Status(models.TextChoices):
        PENDING = 'pending', 'Chờ thanh toán'
        COMPLETED = 'completed', 'Thành công'
        FAILED = 'failed', 'Thất bại'
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payments', verbose_name='Người thanh toán')
    course = models.ForeignKey(Course, on_delete=models.SET_NULL, null=True, related_name='payments', verbose_name='Khóa học')
    amount = models.DecimalField(max_digits=12, decimal_places=0, verbose_name='Số tiền (VNĐ)')
    payment_method = models.CharField(max_length=20, choices=PaymentMethod.choices, verbose_name='Phương thức')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, verbose_name='Trạng thái')
    transaction_id = models.CharField(max_length=100, null=True, blank=True, verbose_name='Mã giao dịch')
    
    created_date = models.DateTimeField(auto_now_add=True)
    payment_date = models.DateTimeField(null=True, blank=True, verbose_name='Ngày thanh toán')
    
    class Meta:
        verbose_name = 'Thanh toán'
        verbose_name_plural = 'Thanh toán'
    
    def __str__(self):
        return f"{self.user.username} - {self.amount:,}đ - {self.get_status_display()}"


class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications', verbose_name='Người nhận')
    title = models.CharField(max_length=255, verbose_name='Tiêu đề')
    message = models.TextField(verbose_name='Nội dung')
    is_read = models.BooleanField(default=False, verbose_name='Đã đọc')
    created_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Thông báo'
        verbose_name_plural = 'Thông báo'
        ordering = ['-created_date']
    
    def __str__(self):
        return f"{self.title} - {self.user.username}"
