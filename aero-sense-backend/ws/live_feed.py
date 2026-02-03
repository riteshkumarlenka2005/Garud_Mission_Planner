"""
WebSocket live feed handler
Additional WebSocket utilities for real-time streaming
"""

import asyncio
import random
from datetime import datetime
from typing import Optional
import logging

logger = logging.getLogger(__name__)


async def generate_mock_telemetry():
    """Generate realistic mock telemetry data for demo purposes"""
    base_lat = 34.0522
    base_lng = -118.2437
    
    return {
        "latitude": base_lat + random.uniform(-0.01, 0.01),
        "longitude": base_lng + random.uniform(-0.01, 0.01),
        "altitude": 100 + random.uniform(0, 200),
        "velocity": 30 + random.uniform(0, 40),
        "heading": random.uniform(0, 360),
        "windSpeed": 5 + random.uniform(0, 20),
        "windDirection": random.uniform(0, 360),
        "temperature": 20 + random.uniform(0, 15),
        "humidity": 40 + random.uniform(0, 40),
        "rainAlert": random.random() < 0.05,
        "humidityAlert": random.random() < 0.1,
        "fogDensity": random.uniform(0, 30),
        "gnssConfidence": 85 + random.uniform(0, 15),
        "riskLevel": random.choice(["low", "low", "low", "medium"]),
        "gnssLock": random.random() > 0.05,
        "autonomyState": random.choice(["navigating", "navigating", "holding", "avoiding_obstacle"]),
        "obstacleDetected": random.random() < 0.1,
        "batteryLevel": max(20, 100 - random.uniform(0, 30)),
        "rpiStatus": "online",
        "esp32Status": "online",
        "signalStrength": 85 + random.uniform(0, 15),
        "timestamp": datetime.utcnow().isoformat()
    }


async def generate_mock_event():
    """Generate random mock events for demo purposes"""
    event_types = [
        ("waypoint_reached", "info", "Waypoint reached successfully"),
        ("altitude_change", "info", "Altitude adjusted to optimal level"),
        ("wind_gust", "warning", "Strong wind gust detected"),
        ("obstacle_detected", "warning", "Obstacle detected ahead"),
        ("gps_drift", "warning", "Minor GPS drift detected"),
        ("battery_low", "warning", "Battery level below 30%"),
        ("sensor_calibration", "info", "Sensor auto-calibration complete"),
        ("vision_nav_active", "info", "Vision navigation activated"),
    ]
    
    event_type, severity, description = random.choice(event_types)
    
    return {
        "eventType": event_type,
        "description": description,
        "severityLevel": severity,
        "isAlert": severity != "info",
        "autonomyState": random.choice(["navigating", "holding", "avoiding_obstacle"]),
        "timestamp": datetime.utcnow().isoformat()
    }


class MockDataStreamer:
    """Generates mock data at regular intervals for demo mode"""
    
    def __init__(self, broadcast_func):
        self.broadcast_func = broadcast_func
        self.running = False
        self._task: Optional[asyncio.Task] = None
    
    async def start(self):
        """Start streaming mock data"""
        self.running = True
        self._task = asyncio.create_task(self._stream_loop())
        logger.info("Mock data streamer started")
    
    async def stop(self):
        """Stop streaming mock data"""
        self.running = False
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
        logger.info("Mock data streamer stopped")
    
    async def _stream_loop(self):
        """Main streaming loop"""
        telemetry_interval = 1.0  # seconds
        event_interval = 5.0  # seconds
        
        last_event_time = datetime.utcnow()
        
        while self.running:
            try:
                # Generate and broadcast telemetry
                telemetry = await generate_mock_telemetry()
                await self.broadcast_func("telemetry", telemetry)
                
                # Occasionally generate events
                now = datetime.utcnow()
                if (now - last_event_time).total_seconds() >= event_interval:
                    if random.random() < 0.3:  # 30% chance each interval
                        event = await generate_mock_event()
                        await self.broadcast_func("event", event)
                        last_event_time = now
                
                await asyncio.sleep(telemetry_interval)
                
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Mock streamer error: {e}")
                await asyncio.sleep(1)
