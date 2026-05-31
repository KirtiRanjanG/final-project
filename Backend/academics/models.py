from django.db import models

class University(models.Model):
    name = models.CharField(max_length=200)
    code = models.CharField(max_length=20, unique=True, blank=True, default='')

    def __str__(self):
        return self.name

    class Meta:
        verbose_name_plural = "Universities"


class College(models.Model):
    name = models.CharField(max_length=200)
    code = models.CharField(max_length=20, unique=True, blank=True, default='')
    university = models.ForeignKey(University, on_delete=models.CASCADE, related_name='colleges')

    def __str__(self):
        return self.name


class Department(models.Model):
    name = models.CharField(max_length=200)
    code = models.CharField(max_length=20, blank=True, default='')
    college = models.ForeignKey(College, on_delete=models.CASCADE, related_name='departments')

    def __str__(self):
        return f"{self.name} - {self.college.name}"