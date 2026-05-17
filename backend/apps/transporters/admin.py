from django.contrib import admin
from .models import Transporter

@admin.register(Transporter)
class TransporterAdmin(admin.ModelAdmin):
    list_display = ['company_name', 'user', 'license_number', 'rating', 'total_deliveries', 'is_active']
    list_filter = ['is_active']
    search_fields = ['company_name', 'user__username', 'license_number']