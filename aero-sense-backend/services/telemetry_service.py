"""
Telemetry service - business logic for telemetry processing
"""

from datetime import datetime
from typing import Optional, Dict, Any, List
import logging

logger = logging.getLogger(__name__)


class TelemetryService:
    """Service for processing and validating telemetry data"""
    
    def __init__(self):
        self.history: List[Dict[str, Any]] = []
        self.max_history = 1000
    
    def process_telemetry(self, telemetry: Dict[str, Any]) -> Dict[str, Any]:
        """Process incoming telemetry data"""
        # Add processing timestamp
        telemetry["processedAt"] = datetime.utcnow().isoformat()
        
        # Calculate derived values
        telemetry["isGpsDenied"] = not telemetry.get("gnssLock", True)
        telemetry["isLowBattery"] = telemetry.get("batteryLevel", 100) < 30
        telemetry["isHighRisk"] = telemetry.get("riskLevel") in ["high", "critical"]
        
        # Store in history
        self.history.insert(0, telemetry)
        if len(self.history) > self.max_history:
            self.history.pop()
        
        return telemetry
    
    def get_statistics(self) -> Dict[str, Any]:
        """Get telemetry statistics"""
        if not self.history:
            return {"available": False}
        
        altitudes = [t.get("altitude", 0) for t in self.history if "altitude" in t]
        speeds = [t.get("velocity", 0) for t in self.history if "velocity" in t]
        batteries = [t.get("batteryLevel", 0) for t in self.history if "batteryLevel" in t]
        
        return {
            "available": True,
            "sampleCount": len(self.history),
            "altitude": {
                "min": min(altitudes) if altitudes else 0,
                "max": max(altitudes) if altitudes else 0,
                "avg": sum(altitudes) / len(altitudes) if altitudes else 0,
            },
            "speed": {
                "min": min(speeds) if speeds else 0,
                "max": max(speeds) if speeds else 0,
                "avg": sum(speeds) / len(speeds) if speeds else 0,
            },
            "battery": {
                "current": batteries[0] if batteries else 0,
                "min": min(batteries) if batteries else 0,
            }
        }
    
    def check_alerts(self, telemetry: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check telemetry for alert conditions"""
        alerts = []
        
        # Battery alert
        if telemetry.get("batteryLevel", 100) < 20:
            alerts.append({
                "type": "battery_critical",
                "severity": "critical",
                "message": f"Battery critically low: {telemetry.get('batteryLevel')}%"
            })
        elif telemetry.get("batteryLevel", 100) < 30:
            alerts.append({
                "type": "battery_low",
                "severity": "warning",
                "message": f"Battery low: {telemetry.get('batteryLevel')}%"
            })
        
        # GPS alert
        if not telemetry.get("gnssLock", True):
            alerts.append({
                "type": "gps_denied",
                "severity": "warning",
                "message": "GPS lock lost - vision navigation active"
            })
        
        # Signal alert
        if telemetry.get("signalStrength", 100) < 50:
            alerts.append({
                "type": "signal_weak",
                "severity": "warning",
                "message": f"Weak signal: {telemetry.get('signalStrength')}%"
            })
        
        # Risk level alert
        if telemetry.get("riskLevel") == "critical":
            alerts.append({
                "type": "risk_critical",
                "severity": "critical",
                "message": "Critical risk level detected"
            })
        
        # Obstacle alert
        if telemetry.get("obstacleDetected"):
            alerts.append({
                "type": "obstacle",
                "severity": "warning",
                "message": f"Obstacle detected at {telemetry.get('obstacleDistance', 'unknown')}m"
            })
        
        return alerts


# Singleton instance
telemetry_service = TelemetryService()
