from rest_framework import serializers
from .models import SupportTicket

class SupportTicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = [
            'id', 
            'user_id',
            'user_email', 
            'user_name',
            'subject', 
            'description', 
            'priority', 
            'category', 
            'status', 
            'created_at', 
            'updated_at'
        ]
        read_only_fields = ['id', 'user_id', 'user_email', 'user_name', 'created_at', 'updated_at']
