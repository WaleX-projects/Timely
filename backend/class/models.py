# app/models.py
from django.db import models
from django.contrib.postgres.fields import ArrayField  # works well with Postgres
import json
class Classroom(models.Model):
    name = models.CharField(max_length=255, help_text="Name of the class or course")
    room = models.CharField(max_length=50, blank=True, help_text="Room number or identifier")
    building = models.CharField(max_length=255, blank=True, help_text="Building or block name")
    latitude = models.FloatField(help_text="Classroom latitude")
    longitude = models.FloatField(help_text="Classroom longitude")
    radius_m = models.FloatField(default=50, help_text="Allowed radius in meters for attendance")
    time_start = models.TimeField(help_text="Class start time")
    time_end = models.TimeField(help_text="Class end time")
    
    teacher = models.CharField(max_length=255, blank=True, help_text="Teacher name or ID")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Classroom"
        verbose_name_plural = "Classrooms"

    def __str__(self):
        return f"{self.name} ({self.room})"


# app/models.py


class StudentFace(models.Model):
    name = models.CharField(max_length=255)
    matric_no = models.CharField(max_length=255)
    descriptor = models.JSONField()  # store 128-d float array
    class Meta:
        unique_together = ['descriptor']
    def __str__(self):
        return self.name

'''
class StudentAttendance(models.Model):
    students = models.ForeignKey(StudentFace,on_delete=models.CASCADE)
    classroom = models.ForeignKey(Classroom,on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.student
'''


