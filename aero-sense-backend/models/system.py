"""
System health and status models
"""

from datetime import datetime
from typing import Optional, Literal, List
from pydantic import BaseModel, Field


class SystemHealth(BaseModel):
    """Complete system health status"""
    
    # Raspberry Pi
    rpiStatus: Literal["online", "offline", "warning"] = Field(default="online")
    rpiCpuUsage: float = Field(default=0, ge=0, le=100, description="CPU usage percentage")
    rpiMemoryUsage: float = Field(default=0, ge=0, le=100, description="Memory usage percentage")
    rpiTemperature: float = Field(default=0, description="RPi temperature in Celsius")
    
    # ESP32
    esp32Status: Literal["online", "offline", "warning"] = Field(default="online")
    esp32Uptime: int = Field(default=0, ge=0, description="ESP32 uptime in seconds")
    
    # GNSS/GPS
    gnssLock: bool = Field(default=True, description="GNSS lock status")
    gnssSatellites: int = Field(default=0, ge=0, description="Number of satellites")
    gnssAccuracy: float = Field(default=0, ge=0, description="GPS accuracy in meters")
    
    # Communication
    signalStrength: float = Field(default=100, ge=0, le=100, description="Signal strength %")
    latencyMs: int = Field(default=0, ge=0, description="Communication latency in ms")
    packetsDropped: int = Field(default=0, ge=0, description="Dropped packets count")
    
    # Power
    batteryLevel: float = Field(default=100, ge=0, le=100, description="Battery level %")
    batteryVoltage: float = Field(default=0, ge=0, description="Battery voltage")
    powerDraw: float = Field(default=0, ge=0, description="Current power draw in watts")
    estimatedFlightTime: int = Field(default=0, ge=0, description="Estimated remaining flight time in seconds")
    
    # Sensors
    camerasOnline: int = Field(default=0, ge=0, description="Number of cameras online")
    sensorsActive: List[str] = Field(default=[], description="List of active sensors")
    
    # Timestamp
    lastUpdate: Optional[datetime] = Field(default=None, description="Last health update time")
    
    class Config:
        json_schema_extra = {
            "example": {
                "rpiStatus": "online",
                "rpiCpuUsage": 45.2,
                "rpiMemoryUsage": 65.8,
                "rpiTemperature": 52.3,
                "esp32Status": "online",
                "esp32Uptime": 3600,
                "gnssLock": True,
                "gnssSatellites": 12,
                "gnssAccuracy": 2.5,
                "signalStrength": 92.0,
                "latencyMs": 45,
                "batteryLevel": 78.5,
                "powerDraw": 45.0,
                "camerasOnline": 2,
                "sensorsActive": ["gps", "imu", "barometer", "camera_rgb", "camera_thermal"]
            }
        }


class SystemSpecification(BaseModel):
    """System specification entry"""
    componentName: str = Field(..., description="Component name")
    specificationValue: str = Field(..., description="Specification value")
    category: str = Field(default="General", description="Category")
    technicalNotes: Optional[str] = Field(default=None, description="Technical notes")
    documentationLink: Optional[str] = Field(default=None, description="Documentation URL")
