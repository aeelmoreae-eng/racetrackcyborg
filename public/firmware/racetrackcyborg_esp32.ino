/*
 * RaceTrackCyborg ESP32 Firmware
 * ================================
 * Controls an RC car's steering servo and ESC via PWM.
 * Connects to the RaceTrackCyborg server over Wi-Fi to receive
 * throttle/steering commands and report telemetry.
 *
 * Compatible with: ESP32-S3, ESP32-S2, ESP32 (original)
 * Board support: Install "esp32" board package in Arduino IDE
 *
 * Wiring:
 *   GPIO 13 -> Steering Servo signal
 *   GPIO 14 -> ESC signal
 *   GPIO 34 -> Battery voltage divider (ADC, optional)
 *   GPIO 4, 5, 15, 16, 17 -> Auxiliary Servos 1-5 (onlinespinart.com servo bench, 0-180 deg)
 *
 * Pin assignments are configurable below.
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>  // Install ArduinoJson library v7+

// ==================== CONFIGURATION ====================
// Wi-Fi credentials
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// Server configuration
const char* SERVER_URL    = "https://racetrackcyborg.com";
const char* DEVICE_TOKEN  = "YOUR_DEVICE_TOKEN_HERE";  // From operator dashboard

// Pin assignments (change to match your wiring)
const int STEERING_PIN    = 13;
const int THROTTLE_PIN    = 14;
const int BATTERY_PIN     = 34;   // ADC pin for battery voltage divider

// Auxiliary servos 1-5 (controlled from the "RC Car Servos" panel on the website)
const int AUX_SERVO_COUNT = 5;
const int AUX_SERVO_PINS[AUX_SERVO_COUNT] = {4, 5, 15, 16, 17};
const int AUX_CENTER_US = 1500;  // 90 degrees

// Servo PWM configuration
const int PWM_FREQ        = 50;   // 50 Hz for standard servos
const int PWM_RESOLUTION  = 16;   // 16-bit resolution
const int STEERING_CH     = 0;    // LEDC channel for steering
const int THROTTLE_CH     = 1;    // LEDC channel for throttle

// Failsafe
const unsigned long FAILSAFE_TIMEOUT_MS = 500;  // Stop if no command within this time
const int THROTTLE_NEUTRAL_US = 1500;           // Neutral ESC microseconds
const int STEERING_CENTER_US  = 1500;           // Center steering microseconds

// Telemetry reporting interval
const unsigned long TELEMETRY_INTERVAL_MS = 1000;

// Battery voltage divider ratio (adjust for your divider)
// If using a voltage divider with R1=10k and R2=10k:
// V_battery = ADC_voltage * (R1+R2)/R2 = ADC_voltage * 2
const float BATTERY_DIVIDER_RATIO = 2.0;
const float BATTERY_MAX_VOLTAGE   = 8.4;  // 2S LiPo full charge
const float BATTERY_MIN_VOLTAGE   = 6.0;  // 2S LiPo minimum

// ==================== GLOBALS ====================
unsigned long lastCommandTime = 0;
unsigned long lastTelemetryTime = 0;
int currentThrottleUs = THROTTLE_NEUTRAL_US;
int currentSteeringUs = STEERING_CENTER_US;
bool failsafeActive = false;

void setup() {
  Serial.begin(115200);
  Serial.println("\n=== RaceTrackCyborg ESP32 Firmware ===");
  Serial.println("Initializing...");

  // Setup PWM channels using LEDC
  ledcAttach(STEERING_PIN, PWM_FREQ, PWM_RESOLUTION);
  ledcAttach(THROTTLE_PIN, PWM_FREQ, PWM_RESOLUTION);

  // Set to neutral/center
  writeServoUs(STEERING_CH, STEERING_PIN, STEERING_CENTER_US);
  writeServoUs(THROTTLE_CH, THROTTLE_PIN, THROTTLE_NEUTRAL_US);

  // Auxiliary servos start centered at 90 degrees
  for (int i = 0; i < AUX_SERVO_COUNT; i++) {
    ledcAttach(AUX_SERVO_PINS[i], PWM_FREQ, PWM_RESOLUTION);
    writeServoUs(0, AUX_SERVO_PINS[i], AUX_CENTER_US);
  }

  // Connect to Wi-Fi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWi-Fi connected!");
    Serial.print("IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWi-Fi connection failed! Running in offline mode.");
  }

  lastCommandTime = millis();
  Serial.println("Ready. Polling for commands...");
}

void loop() {
  unsigned long now = millis();

  // Check Wi-Fi
  if (WiFi.status() != WL_CONNECTED) {
    applyFailsafe();
    delay(1000);
    WiFi.reconnect();
    return;
  }

  // Poll for commands
  pollCommand();

  // Check failsafe
  if (now - lastCommandTime > FAILSAFE_TIMEOUT_MS) {
    if (!failsafeActive) {
      Serial.println("FAILSAFE: No command received, stopping!");
      failsafeActive = true;
    }
    applyFailsafe();
  }

  // Report telemetry periodically
  if (now - lastTelemetryTime > TELEMETRY_INTERVAL_MS) {
    reportTelemetry();
    lastTelemetryTime = now;
  }

  delay(50);  // ~20 Hz polling
}

void pollCommand() {
  HTTPClient http;
  String url = String(SERVER_URL) + "/api/device/" + String(DEVICE_TOKEN) + "/command";
  
  http.begin(url);
  http.setTimeout(2000);
  int httpCode = http.GET();

  if (httpCode == 200) {
    String payload = http.getString();
    JsonDocument doc;
    DeserializationError error = deserializeJson(doc, payload);
    
    if (!error) {
      int throttleUs = doc["throttle_us"] | THROTTLE_NEUTRAL_US;
      int steeringUs = doc["steering_us"] | STEERING_CENTER_US;
      
      currentThrottleUs = throttleUs;
      currentSteeringUs = steeringUs;
      
      writeServoUs(THROTTLE_CH, THROTTLE_PIN, currentThrottleUs);
      writeServoUs(STEERING_CH, STEERING_PIN, currentSteeringUs);

      // Auxiliary servos: server sends servos_us[] (500-2500us = 0-180 deg)
      JsonArray aux = doc["servos_us"].as<JsonArray>();
      for (int i = 0; i < AUX_SERVO_COUNT && i < (int)aux.size(); i++) {
        int us = aux[i] | AUX_CENTER_US;
        writeServoUs(0, AUX_SERVO_PINS[i], constrain(us, 500, 2500));
      }
      
      lastCommandTime = millis();
      failsafeActive = false;
    }
  } else if (httpCode == 401) {
    Serial.println("ERROR: Invalid device token!");
  } else {
    Serial.printf("HTTP error: %d\n", httpCode);
  }

  http.end();
}

void reportTelemetry() {
  HTTPClient http;
  String url = String(SERVER_URL) + "/api/device/" + String(DEVICE_TOKEN) + "/telemetry";
  
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(2000);

  // Read battery
  float batteryPercent = readBatteryPercent();
  int rssi = WiFi.RSSI();
  int speed = abs(currentThrottleUs - THROTTLE_NEUTRAL_US) / 5;  // Rough speed estimate
  float steeringAngle = (float)(currentSteeringUs - STEERING_CENTER_US) / 500.0 * 45.0;

  JsonDocument doc;
  doc["battery"] = batteryPercent;
  doc["rssi"] = rssi;
  doc["speed"] = speed;
  doc["steeringAngle"] = steeringAngle;

  String payload;
  serializeJson(doc, payload);
  int httpCode = http.POST(payload);
  
  if (httpCode != 200) {
    Serial.printf("Telemetry POST failed: %d\n", httpCode);
  }

  http.end();
}

void applyFailsafe() {
  currentThrottleUs = THROTTLE_NEUTRAL_US;
  currentSteeringUs = STEERING_CENTER_US;
  writeServoUs(THROTTLE_CH, THROTTLE_PIN, THROTTLE_NEUTRAL_US);
  writeServoUs(STEERING_CH, STEERING_PIN, STEERING_CENTER_US);
}

void writeServoUs(int channel, int pin, int microseconds) {
  // Convert microseconds to duty cycle for 16-bit resolution at 50Hz
  // 50Hz = 20000us period
  // duty = (microseconds / 20000) * 65536
  uint32_t duty = (uint32_t)((float)microseconds / 20000.0 * 65536.0);
  ledcWrite(pin, duty);
}

float readBatteryPercent() {
  int raw = analogRead(BATTERY_PIN);
  float voltage = (raw / 4095.0) * 3.3 * BATTERY_DIVIDER_RATIO;
  float percent = (voltage - BATTERY_MIN_VOLTAGE) / (BATTERY_MAX_VOLTAGE - BATTERY_MIN_VOLTAGE) * 100.0;
  return constrain(percent, 0.0, 100.0);
}
