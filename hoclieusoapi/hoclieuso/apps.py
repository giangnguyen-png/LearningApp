from django.apps import AppConfig


class HoclieusoConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'hoclieuso'
    verbose_name = '📚 HỌC LIỆU SỐ'

    def ready(self):
        from django.contrib import admin
        from django.contrib.auth.models import Group


        try:
            admin.site.unregister(Group)
        except:
            pass


        try:
            from oauth2_provider.models import (
                Application, AccessToken, Grant, RefreshToken, IDToken
            )
            admin.site.unregister(Application)
            admin.site.unregister(AccessToken)
            admin.site.unregister(Grant)
            admin.site.unregister(RefreshToken)
            admin.site.unregister(IDToken)
        except:
            pass
