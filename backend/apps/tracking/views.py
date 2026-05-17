from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_gis.serializers import GeoFeatureModelSerializer
from .models import TrackingPoint
from apps.orders.models import Order


class TrackingPointSerializer(GeoFeatureModelSerializer):
    class Meta:
        model = TrackingPoint
        geo_field = 'location'
        fields = ['id', 'order', 'vehicle', 'speed_kmh', 'heading', 'timestamp']


class OrderTrackingView(generics.ListAPIView):
    serializer_class = TrackingPointSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        order_id = self.kwargs['order_id']
        return TrackingPoint.objects.filter(order_id=order_id).order_by('-timestamp')[:100]


class LivePositionsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from apps.vehicles.models import Vehicle
        from apps.vehicles.views import VehicleSerializer
        vehicles = Vehicle.objects.filter(
            status='on_mission',
            current_location__isnull=False
        )
        if request.user.role == 'transporter':
            vehicles = vehicles.filter(transporter__user=request.user)
        data = [
            {
                'vehicle_id': v.id,
                'plate': v.plate_number,
                'latitude': v.current_location.y,
                'longitude': v.current_location.x,
                'last_seen': v.last_seen,
                'status': v.status,
            }
            for v in vehicles
        ]
        return Response(data)
