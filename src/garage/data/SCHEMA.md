# Drone Garage — options catalogue schema

App: Rocket-League-garage-style configurator for Cascabel's POC drone "Santanero Uno" (P1, Quad 20", 790 mm wheelbase,
MTOW 9.41 kg at 2 kg payload, 2x Turnigy 6S 16000 mAh = 710 Wh, Kakute H7 + PX4, Pi 3A+ LTE bridge, Pi camera on nose,
servo-pin box release, T-skid gear, manual strap battery tray, landed cost €2,485 on Aruba via route L2, hard cap €2,500).
Bases also selectable: P2 (Quad 18") and V1 (Hexa 16", Pixhawk, auto-swap target, ~€4,005).
Source data: site_extract.json (POC BOMs), alternatives.txt (research site's autonomy/safety variants page).

All money in EUR incl. VAT, as landed delta vs the POC default (default option of each slot = 0).
Output: a JSON array of option objects, file path given in your brief.

```json
{
  "id": "swap_side_cassette",        // unique snake_case
  "slot": "battery_swap",            // one of the slots below
  "name": "Side cassette on rails",  // ≤ 28 chars, tile title
  "tagline": "Slides out sideways at the dock", // ≤ 60 chars
  "viz": "side_cassette",            // MUST be one of the slot's viz keys below
  "default": false,                  // true only for the option that matches today's Santanero Uno
  "cost_eur": 180,                   // delta on the drone (landed, incl. VAT)
  "ground_cost_eur": 0,              // one-off ground/dock/hub equipment outside the drone (0 if none)
  "mass_g": 220,                     // delta on the drone (negative allowed)
  "wh": null,                        // battery slot only: total pack energy in Wh
  "lead_days": 7,                    // longest delivery time of its parts to NL
  "dev_weeks": 4,                    // extra engineering weeks (one part-time engineer)
  "autonomy": 0,                     // autonomy level this enables (0–4) or 0
  "pros": ["…", "…"],                // 2–4 short items (≤ 70 chars each)
  "cons": ["…", "…"],                // 2–4 short items
  "requires": [],                    // ids that must also be selected (keep rare)
  "conflicts": [],                   // ids that cannot be combined (keep rare)
  "parts": "Main real part(s) + shop",    // ≤ 120 chars, real off-the-shelf product names where possible
  "source": "https://…",             // one URL backing the price, or "" if estimate
  "estimate": true                   // true if price is an engineering estimate
}
```

## Slots and allowed viz keys
Single-select unless marked (multi).
- battery_swap: strap (POC default: Kevlar straps + AS150U), latch, side_cassette, bottom_cassette, top_swap, hot_swap, contact_charge
- battery: pack_2x16 (POC default), pack_2x12, pack_2x22ss, pack_liion, pack_1x22, pack_4x10   — also give "wh"
- fc: fc_small (POC default Kakute H7), fc_pixhawk, fc_cube
- compute: none, pi_small (POC default Pi 3A+), pi5, jetson
- camera: none, cam_nose (POC default Pi cam), cam_gimbal, cam_down, cam_stereo, cam_thermal
- sensors (multi; no default): lidar_down, rtk_gps, dual_gps, adsb, radar_front, flow_sensor
- comms (multi; LTE modem is always fitted, no default): sik_915, elrs_rx, sat_iot, mesh_radio
- props: folding_poly (POC default), carbon_fixed, low_noise
- gear: t_skid (POC default), tall_skid, retract, fold_arms
- protection: bare (POC default), coating, canopy_ip43
- payload: servo_pin (POC default), winch, cradle_hook, insulated_box, belly_pod, dual_hook
- safety (multi; no default): parachute, prop_guards, strobes, fts_module, buzzer_beacon
- tools: wrench_kit (POC default: build/field with hex drivers + prop wrench), toolless, field_case
- autonomy: L0, L1 (POC default: flies route + drops box itself), L2, L3, L4   (software/ops level; dev_weeks matter most)
- dock: none (POC default: hand-held at store), cardboard, marker_mat, charge_pad, cradle, swap_dock, rooftop_hangar, lander_box, drop_box, tower, lab_box (Dock Lab family: looks.json `dims_mm` + `flags` {bars, drum, sweep, winch, chute, lockers, door, shuttle})
