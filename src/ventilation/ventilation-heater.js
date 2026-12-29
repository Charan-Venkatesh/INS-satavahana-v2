// Burner temperature cycle (circuit 2). Starts at 0 °C. Once the circuit is running with air flowing it comes up to room
// temperature (40 °C). With the burner switched ON and air through it the burner fires and the temperature climbs
// gradually to 70 °C, where the burner cuts OFF by itself.
const COOLED = 25;   // coolest the cooling water brings it, °C
export const ROOM = 40, PEAK = 70;
const ROOM_RATE = 4,HEAT_RATE = 4, SLOW_RATE = 1.5, COOL_RATE = 3;      // °C per second (simulation time)
export const newHeater = () => ({ T: 0, firing: false, cooling: false });

// The cooler only slows the heating: with water in it a lit burner still climbs 0 → 40 → 70 °C, at SLOW_RATE, and cuts
// off at 70 °C as usual. A burner that is switched off cools down (to 25 °C at the lowest while water is in the cooler).
// armed: burner ON with air through it; air: any air through the burner section; water: water in the cooler; running: started
export function stepHeater(h, { running, air, armed, water }, dt) {
  const was = h.firing;
  let cutoff = false;
  if (!running || !air) {                                  // circuit not complete: burner out, back to 0 °C
    h.firing = h.cooling = false;
    h.T = Math.max(0, h.T - COOL_RATE * 2 * dt);
  } else if (!armed) {                                     // burner off: the temperature falls
    h.T = Math.min(h.T, Math.max(water ? COOLED : ROOM, h.T - COOL_RATE * dt));
    h.cooling = h.firing = false;
  } else if (h.T < ROOM) {                                 // coming up to room temperature
    h.firing = true; h.T = Math.min(ROOM, h.T + (water ? SLOW_RATE : ROOM_RATE) * dt);   // client document: lit and blue below 40 °C
  } else if (h.cooling) {                                  // cut off at 70: it cools down by itself and lights again at 40 °C, so it is never stuck
    h.firing = false; h.T = Math.max(ROOM, h.T - COOL_RATE * dt); if (h.T <= ROOM) h.cooling = false;
  } else {                                                 // firing without cooling water: the temperature rises
    h.cooling = false; h.firing = true; h.T = Math.min(PEAK, h.T + (water ? SLOW_RATE : HEAT_RATE) * dt);
    if (h.T >= PEAK) { h.firing = false; h.cooling = true; cutoff = true; }
  }
  const T = Math.round(h.T);
  const state = !running || !air ? (T > 0 ? 'Cooling' : 'Off')
    : h.cooling ? (water ? 'Cooling' : 'Off · cut off at ' + PEAK + ' °C') : h.firing ? (water ? 'Heating slowly' : 'Heating') : armed ? 'Ready' : 'Room temperature';
  return { temperature: T, heating: h.firing, state, cutoff: cutoff && was };
}
