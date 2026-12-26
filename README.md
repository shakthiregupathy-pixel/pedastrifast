# 🚌 PedastriFast
### Smart Bus-Stop Safety and Intelligent Passenger Monitoring System

**Making Every Bus Stop Safer, Smarter, and More Connected.**

---

## 1. Theme and Problem

### Problem Statement

Passengers often rush towards buses when they are about to arrive or depart from bus stops. This creates dangerous situations, especially for children, elderly people, and pedestrians.

Bus drivers may also have difficulty identifying passengers approaching the bus stop or people attempting to board at the last moment.

**Key Problems:**
- Passengers running towards moving or departing buses.
- Increased risk of road accidents near bus stops.
- Lack of real-time passenger proximity alerts.
- Limited coordination between passengers and bus drivers.
- Difficulty accessing bus arrival information.

### Objective

To develop an intelligent bus-stop safety system that reduces passenger rushing, improves awareness of approaching buses, and provides timely alerts through IoT hardware and a software dashboard.

---

## 2. Solution Overview

PedastriFast is a smart bus-stop safety solution combining IoT hardware and a software-based bus monitoring platform.

### Hardware Solution
- ESP32 microcontroller for processing sensor data.
- Two HC-SR04 ultrasonic sensors for detecting nearby movement.
- LCD display for showing system information.
- Red and green LEDs for visual alerts.
- Buzzer for warning notifications.

### Software Solution
- Interactive bus-stop monitoring dashboard.
- Multiple bus routes and arrival information.
- Bus movement visualization.
- Passenger and pedestrian monitoring.
- Driver alert interface.
- Location-based bus information.

### Target Users
- Bus passengers.
- Pedestrians.
- Children and elderly people.
- Bus drivers.
- Transport administrators.

---

## 3. How It Works

### System Architecture

**Hardware Workflow:**

1. The HC-SR04 ultrasonic sensors continuously measure nearby distances.
2. The ESP32 receives and processes sensor readings.
3. When a person enters the configured detection zone, the system identifies a potential safety situation.
4. The system activates the appropriate visual or audio alert.
5. The LCD displays relevant safety information.

**Software Workflow:**

1. Users access the PedastriFast application.
2. They select their city and bus-stop location.
3. The dashboard displays available bus routes.
4. Bus arrival information is displayed.
5. The system visualizes bus movement and passenger-related information.
6. Driver and administrator dashboards provide safety monitoring information.

### Hardware Architecture

| Component | Function |
|---|---|
| ESP32 | Main controller |
| HC-SR04 Sensor 1 | Distance detection |
| HC-SR04 Sensor 2 | Additional detection zone |
| LCD 16×2 I2C | Displays system status |
| Red LED | Warning indication |
| Green LED | Safe/normal indication |
| Buzzer | Audio alert |

---

## 4. Setup and Run

### A. Hardware Setup

**Steps:**

1. Connect the ESP32 DevKit V1 to the required components.
2. Connect two HC-SR04 ultrasonic sensors.
3. Connect the LCD 16×2 I2C display.
4. Connect red and green LEDs with appropriate resistors.
5. Connect the buzzer.
6. Verify all circuit connections.
7. Upload the ESP32 Arduino code.
8. Power on the system and test different detection distances.

### B. Software Setup

**Live Application:** https://pedastrifast.vercel.app/

**GitHub Repository:** https://github.com/shakthiregupathy-pixel/pedastrifast

**Steps:**

1. Open the GitHub repository.
2. Clone or download the project source code.
3. Install the required dependencies.
4. Configure environment variables, if required.
5. Start the development server using the configured project command.
6. Open the application in a browser.
7. Select a location and explore bus routes, arrival information, and monitoring features.

---

## 5. Data or Components

### Hardware Component List

| Component | Quantity |
|---|---:|
| ESP32 DevKit V1 | 1 |
| HC-SR04 Ultrasonic Sensor | 2 |
| LCD 16×2 I2C | 1 |
| Red LED | 1 |
| Green LED | 1 |
| 220Ω Resistors | 2 |
| 1kΩ Resistors | 2 |
| 2kΩ Resistors | 2 |
| Buzzer | 1 |
| Jumper Wires | As required |

### Data Used

The prototype uses:

- Ultrasonic sensor distance readings.
- Configured passenger detection threshold.
- Bus location information.
- Bus route information.
- Bus arrival information.
- Passenger proximity information.

**Simulation and Data Note:** Bus tracking and arrival information should be treated as simulated unless connected to a real-time transport data source.

---

## 6. Results

### Testing Scenarios

| Test Scenario | Expected Behaviour |
|---|---|
| No person in detection zone | Normal system status |
| Person detected within configured distance | Detection alert triggered |
| Person moves away | System returns to normal status |
| Both sensors detect movement | System processes both sensor readings |
| Bus arrival information displayed | Arrival information shown |
| Different location selected | Corresponding bus routes displayed |

### Expected Outcomes

- Detection of people entering the configured safety zone.
- Visual and audio warning notifications.
- Improved awareness of passenger movement.
- Interactive bus tracking and arrival information.
- Better coordination between passengers and drivers.

### Limitations

- Ultrasonic sensors provide distance measurements and cannot reliably identify individual passengers.
- Bus tracking and arrival information are simulated unless connected to a real-time transport data source.
- The prototype requires real-world testing before deployment.

---

## 7. Demo and Project Links

| Resource | Link |
|---|---|
| GitHub Repository | [PedastriFast – GitHub](https://github.com/shakthiregupathy-pixel/pedastrifast) |
| Live Software Demo | [PedastriFast – Live Website](https://pedastrifast.vercel.app/) |

---

## 8. Team

### Project Development Team

| S. No. | Team Member | Role | Contribution |
|---|---|---|---|
| 1 | **Shakthi R** | Hardware Development | ESP32 and sensor integration |
| 2 | **Soundharya V** | Software Development | Dashboard and application development |
| 3 | **Suvetha M** | System Integration | Hardware and software integration |
| 4 | **Sabeela N** | Documentation and Testing | Testing and project documentation |

---

## Future Enhancements

- Integration with real-time public transport APIs.
- GPS-based live bus tracking.
- Mobile application for passengers.
- Improved pedestrian detection using advanced sensors.
- Cloud-based monitoring for transport administrators.
- Real-world deployment and field testing.

---

## Conclusion

PedastriFast aims to make public transportation safer by combining IoT-based pedestrian detection with intelligent bus monitoring software.

By providing timely alerts, bus arrival information, and better passenger awareness, the system aims to reduce unsafe rushing behaviour and contribute to safer bus-stop environments.

**Project Motto: Making Every Bus Stop Safer, Smarter, and More Connected.**
