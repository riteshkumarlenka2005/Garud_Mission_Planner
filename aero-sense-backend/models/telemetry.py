"""
Telemetry data models with validation
All fields from master prompt for comprehensive drone telemetry
"""

from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, Field


class TelemetryData(BaseModel):
    """Complete telemetry data from drone"""
    
    # GPS Position
    latitude: float = Field(..., ge=-90, le=90, description="GPS latitude")
    longitude: float = Field(..., ge=-180, le=180, description="GPS longitude")
    
    # Flight Data
    altitude: float = Field(default=0, ge=0, description="Altitude in meters")
    velocity: float = Field(default=0, ge=0, description="Velocity in km/h")
    heading: float = Field(default=0, ge=0, le=360, description="Heading in degrees")
    
    # Environmental
    windSpeed: float = Field(default=0, ge=0, description="Wind speed in km/h")
    windDirection: float = Field(default=0, ge=0, le=360, description="Wind direction in degrees")
    temperature: Optional[float] = Field(default=None, description="Temperature in Celsius")
    humidity: Optional[float] = Field(default=None, ge=0, le=100, description="Humidity percentage")
    
    # Weather Alerts
    rainAlert: bool = Field(default=False, description="Rain detected")
    humidityAlert: bool = Field(default=False, description="High humidity alert")
    fogDensity: float = Field(default=0, ge=0, le=100, description="Fog density percentage")
    
    # Navigation
    gnssConfidence: float = Field(default=100, ge=0, le=100, description="GNSS confidence percentage")
    riskLevel: Literal["low", "medium", "high", "critical"] = Field(default="low", description="Current risk level")
    gnssLock: bool = Field(default=True, description="GNSS lock status")
    
    # Autonomy
    autonomyState: Literal[
        "idle", "navigating", "holding", "avoiding_obstacle", 
        "returning_home", "emergency", "manual"
    ] = Field(default="idle", description="Current autonomy state")
    
    # Obstacles
    obstacleDetected: bool = Field(default=False, description="Obstacle currently detected")
    obstacleDistance: Optional[float] = Field(default=None, ge=0, description="Distance to obstacle in meters")
    depthEstimate: Optional[float] = Field(default=None, ge=0, description="Ground depth estimate in fog/low visibility")
    
    # System Health
    batteryLevel: float = Field(default=100, ge=0, le=100, description="Battery percentage")
    rpiStatus: Literal["online", "offline", "warning"] = Field(default="online", description="Raspberry Pi status")
    esp32Status: Literal["online", "offline", "warning"] = Field(default="online", description="ESP32 status")
    signalStrength: float = Field(default=100, ge=0, le=100, description="Signal strength percentage")
    
    # Metadata
    timestamp: Optional[datetime] = Field(default=None, description="Telemetry timestamp")
    missionId: Optional[str] = Field(default=None, description="Associated mission ID")
    
    class Config:
        json_schema_extra = {
            "example": {
                "latitude": 34.0522,
                "longitude": -118.2437,
                "altitude": 150.5,
                "velocity": 45.2,
                "heading": 270.0,
                "windSpeed": 12.5,
                "windDirection": 180.0,
                "temperature": 24.5,
                "humidity": 65.0,
                "rainAlert": False,
                "humidityAlert": False,
                "fogDensity": 10.0,
                "gnssConfidence": 95.0,
                "riskLevel": "low",
                "gnssLock": True,
                "autonomyState": "navigating",
                "obstacleDetected": False,
                "batteryLevel": 85.5,
                "rpiStatus": "online",
                "esp32Status": "online",
                "signalStrength": 92.0
            }
        }


class TelemetryResponse(BaseModel):
    """Response after telemetry update"""
    success: bool
    message: str
    timestamp: datetime
    telemetryId: Optional[str] = None
