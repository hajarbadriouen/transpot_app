from django.contrib.gis.db import models
from django.conf import settings


class Transporter(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='transporter_profile'
    )
    company_name = models.CharField(max_length=200)
    license_number = models.CharField(max_length=50, unique=True)
    coverage_area = models.PolygonField(srid=4326, null=True, blank=True)
    rating = models.FloatField(default=0.0)
    total_deliveries = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'transporters'

    def __str__(self):
        return self.company_name
