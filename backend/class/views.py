
from rest_framework import viewsets
from .models import Classroom,StudentFace
from .serializers import ClassroomSerializer,StudentFaceSerializer
from rest_framework.decorators import api_view
from rest_framework.response import Response

class ClassroomViewSet(viewsets.ModelViewSet):
    queryset = Classroom.objects.all()
    serializer_class = ClassroomSerializer



@api_view(['POST'])
def register_face(request):
    """
    Register a new face. Expects JSON:
    { "name": "best", "matic no":"210114024" "descriptor": [0.123, 0.234, ..., 0.456] }
    """
    serializer = StudentFaceSerializer(data=request.data)
    #here we will verify if decrip
    if serializer.is_valid():
        serializer.save()
        return Response({"status": "ok", "data": serializer.data})
    return Response({"status": "error", "errors": serializer.errors}, status=400)

@api_view(['GET'])
def get_faces(request):
    """
    Get all stored faces
    """
    faces = StudentFace.objects.all()
    serializer = StudentFaceSerializer(faces, many=True)
    return Response(serializer.data)
