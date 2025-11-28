from django.contrib import admin
from .models import SupportTicket

@admin.register(SupportTicket)
class SupportTicketAdmin(admin.ModelAdmin):
    list_display = ['subject', 'user_email', 'user_name', 'priority', 'category', 'status', 'created_at']
    list_filter = ['status', 'priority', 'category', 'created_at']
    search_fields = ['subject', 'description', 'user_email', 'user_name', 'user_id']
    readonly_fields = ['user_id', 'user_email', 'user_name', 'created_at', 'updated_at']
    
    fieldsets = (
        ('User Information', {
            'fields': ('user_id', 'user_email', 'user_name')
        }),
        ('Ticket Information', {
            'fields': ('subject', 'description')
        }),
        ('Classification', {
            'fields': ('priority', 'category', 'status')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        # Admins can see all tickets
        return qs
