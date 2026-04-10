from rest_framework.permissions import IsAuthenticated, BasePermission


class CommentOwner(IsAuthenticated):
    def has_object_permission(self, request, view, comment):
        return super().has_permission(request, view) and request.user == comment.user


class IsLecturer(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'lecturer'


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.role == 'admin' or request.user.is_superuser
        )


class IsStudent(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'student'


class IsLecturerOrAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.role in ['lecturer', 'admin'] or request.user.is_superuser
        )


class IsOwnerOrReadOnly(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True

        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'author'):
            return obj.author == request.user
        if hasattr(obj, 'student'):
            return obj.student == request.user
        
        return False


class IsCourseInstructor(BasePermission):
    def has_object_permission(self, request, view, obj):
        if hasattr(obj, 'course'):
            return obj.course.instructor == request.user
        if hasattr(obj, 'instructor'):
            return obj.instructor == request.user
        return False


class IsEnrolledOrInstructor(BasePermission):
    def has_object_permission(self, request, view, obj):
        from hoclieuso.models import Enrollment
        
        if request.user.role in ['admin', 'lecturer']:
            return True
        
        course = None
        if hasattr(obj, 'course'):
            course = obj.course
        elif hasattr(obj, 'lesson'):
            course = obj.lesson.course
        
        if course:
            return Enrollment.objects.filter(
                student=request.user,
                course=course,
                status='active'
            ).exists()
        
        return False
