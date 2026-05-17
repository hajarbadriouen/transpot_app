from rest_framework import serializers, viewsets, permissions
from .models import Vehicle, Driver


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = '__all__'
        read_only_fields = ['transporter', 'created_at']

    def create(self, validated_data):
        user = self.context['request'].user
        try:
            validated_data['transporter'] = user.transporter_profile
        except Exception:
            from rest_framework.exceptions import ValidationError
            raise ValidationError(
                'You do not have a transporter profile yet. '
                'Please create one first via /api/transporters/'
            )
        return super().create(validated_data)


class DriverSerializer(serializers.ModelSerializer):
    class Meta:
        model = Driver
        fields = '__all__'
        read_only_fields = ['transporter', 'created_at']

    def create(self, validated_data):
        user = self.context['request'].user
        validated_data['transporter'] = user.transporter_profile
        return super().create(validated_data)


class IsTransporterOwner(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        return obj.transporter.user == request.user


class VehicleViewSet(viewsets.ModelViewSet):
    serializer_class = VehicleSerializer
    permission_classes = [permissions.IsAuthenticated, IsTransporterOwner]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Vehicle.objects.all()
        return Vehicle.objects.filter(transporter__user=user)


class DriverViewSet(viewsets.ModelViewSet):
    serializer_class = DriverSerializer
    permission_classes = [permissions.IsAuthenticated, IsTransporterOwner]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Driver.objects.all()
        return Driver.objects.filter(transporter__user=user)
