# Project memory

## Product intent & audience

- SafeStop – Bus-Stop Dash Prevention System: IoT demo web app that discourages dangerous highway crossing by reducing "fear of missing the bus" (clear ETA info + footbridge messaging) and alerting drivers to pedestrians in a crossing zone.
- Audience: technical project demonstration / evaluators (smart-city IoT context, likely academic or civic pitch).
- Five functional modules + hardware integration panel: Passenger Dashboard, Bus Tracking, Pedestrian Detection, Driver Alert, Admin Dashboard, ESP32 Hardware Panel — all sharing live state.
- No login, no paid APIs; LocalStorage persists event history and counters. Target stack: Vite + React + TypeScript + Tailwind + Lucide icons.

## Brand personality & voice

- Professional, trustworthy smart-city safety product; honest about simulation — all simulated data is explicitly labeled, never presented as live GPS or real sensor input.
- Calm reassurance for passengers ("Don't rush. Use the footbridge.") vs urgent alarm tone for drivers ("PEDESTRIAN AHEAD – SLOW DOWN").

## Visual design & UX direction

- Dark navy base with white text; safety orange and red as alert/accent colors; a sky-blue accent denotes normal "approaching" bus status.
- Large flashing/pulsing visual warning for driver alerts; pulsing red danger indicator for detection; a pulsing red dot appears on the active nav tab when detection is live.
- Visual route = animated 5-stop route timeline/diagram (not a map API).
- Responsive, clean dashboard layout with tabbed navigation across modules; two-step confirmation for destructive reset-demo; clear-history control for event log.

## Decisions, constraints & rationale

- All data simulated in a shared React store (reducer + derived values): bus moves along a predefined 5-stop route with Start/Pause/Reset and a "simulate traffic delay" control that flips status to Delayed; ETA computed from simulated distance/speed and updates via automatic countdown tick.
- Pedestrian detection events propagate instantly across passenger, driver, admin, and hardware panels; detection includes event time, clear-crossing control, and a detection log.
- Hardware panel shows ESP32 as "Simulation Mode" with sensor 1/2, LCD, red/green LED, buzzer states plus per-device simulate controls — deliberately not pretending real hardware is connected.
- Notifications fire when ETA shifts by ≥30s or bus arrives; event history + counters persist to LocalStorage and survive reloads.
- Build and TypeScript type-check pass.

## Open questions & assumptions

- Sky-blue status accent extends the specified navy/orange/red palette — confirm acceptable or should be remapped.
- Route, stop list, speeds, and ETA thresholds are demo-tuned and may need alignment with a real route spec.
- Actual ESP32 integration is out of scope for the demo; future work would replace the simulation store with real sensor feeds via a bridge (e.g., WebSocket/MQTT).