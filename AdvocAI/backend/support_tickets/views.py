from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import SupportTicket
from .serializers import SupportTicketSerializer

class SupportTicketViewSet(viewsets.ModelViewSet):
    serializer_class = SupportTicketSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Users can only see their own tickets
        # request.user is the MongoEngine User object
        user_id = str(self.request.user.id) if hasattr(self.request.user, 'id') else None
        if user_id:
            return SupportTicket.objects.filter(user_id=user_id)
        return SupportTicket.objects.none()
    
    def perform_create(self, serializer):
        # Automatically set the user information from the MongoEngine User
        user = self.request.user
        serializer.save(
            user_id=str(user.id),
            user_email=user.email,
            user_name=user.get_full_name() if hasattr(user, 'get_full_name') else user.email
        )
    
    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        """Update the status of a ticket"""
        ticket = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in ['active', 'solved', 'inactive']:
            return Response(
                {'error': 'Invalid status'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        ticket.status = new_status
        ticket.save()
        
        serializer = self.get_serializer(ticket)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get ticket statistics for the current user"""
        queryset = self.get_queryset()
        
        stats = {
            'total': queryset.count(),
            'active': queryset.filter(status='active').count(),
            'solved': queryset.filter(status='solved').count(),
            'inactive': queryset.filter(status='inactive').count(),
        }
        
        return Response(stats)
