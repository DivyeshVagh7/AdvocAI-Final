from django.db import models

class SupportTicket(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('solved', 'Solved'),
        ('inactive', 'Inactive'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]
    
    CATEGORY_CHOICES = [
        ('general_inquiry', 'General Inquiry'),
        ('technical_issue', 'Technical Issue'),
        ('feature_request', 'Feature Request'),
        ('bug_report', 'Bug Report'),
        ('account_issue', 'Account Issue'),
        ('other', 'Other'),
    ]
    
    # Store user information as strings since User is in MongoDB
    user_id = models.CharField(max_length=255)  # MongoDB ObjectId as string
    user_email = models.EmailField(max_length=255)
    user_name = models.CharField(max_length=255, default='')
    
    subject = models.CharField(max_length=255)
    description = models.TextField()
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='general_inquiry')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user_id']),
            models.Index(fields=['user_email']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.subject} - {self.user_email} ({self.status})"
