# ADIN Earthquake Lab

**Magnitude is multiplication in disguise — energy, waves, depth and the giants, in simple words.**

When the news says magnitude 7 instead of 6, that is not "one more". The wave
height is 10 times bigger and the energy is about 32 times more. This lab lets
you feel that hidden multiplication, compare real quakes, time the waves, and
see why the same magnitude can be harmless in one place and deadly in another.

![ADIN Earthquake Lab preview](screenshot.png)

## How to use

Open `index.html` in any browser. No account, no internet, no install.

1. **Magnitude & energy** — drag the slider (M0–M10): energy in joules from
   `log₁₀ E = 1.5M + 4.8`, TNT equivalent, seismic moment, class and what is
   typically felt. Presets include the M9.5 Chile 1960 record.
2. **Compare two** — any two magnitudes: wave-height ratio, energy ratio, and
   how many small quakes equal one big one (M7.8 vs M6.3 = 178× the energy).
3. **Largest ever recorded** — the USGS top 10 (Chile 1960 M9.5 down to
   Assam–Tibet 1950 M8.6, including Kamchatka 2025 M8.8), each with energy,
   TNT equivalent and "how many M6s". Tap a row to load it in the explorer.
4. **Waves & distance** — P-wave (~6 km/s) and S-wave (~3.5 km/s) arrival
   times, the S-minus-P distance rule (~8 km per second of gap), an
   illustrated seismogram, and why early warning works.
5. **Depth & distance** — hypocentral distance, shallow/intermediate/deep
   classes, and geometric spreading (energy density ~1/distance²) showing why
   a shallow M6 under a city can beat a deep M7 offshore.
6. **Fault slip** — moment magnitude from the fault itself:
   `M₀ = μ × A × D`, `Mw = ⅔(log₁₀ M₀ − 9.1)`, and why Richter saturates.
7. **How often · aftershocks** — USGS long-term yearly averages (~1 M8+,
   ~15 M7s, ~134 M6s per year), Båth's law (largest aftershock ≈ M−1.2) and
   Omori's law (rate falls ~1/time).
8. **Intensity** — the full Modified Mercalli I–XII table, and why magnitude
   is one number while intensity is a map.
9. **Staying safe** — Drop, Cover, Hold On; coast/tsunami and aftershock
   basics, in general-education form.
10. **Learn cards + 8-question quiz** — every quiz answer computed by the
    same maths as the tools.

## Tests — proven, not claimed

```
node tests/run-tests.js   # 209/209
node tests/smoke.js       # 31/31 DOM-stub first-paint + interactions
python3 make-screenshot.py  # preview from the same formulas, with asserts
```

Textbook anchors checked: M5 = 2.0×10¹² J, M6 = 6.31×10¹³ J ≈ 15,080 t TNT,
M7 = 2.0×10¹⁵ J, M9 = 2.0×10¹⁸ J; energy ×31.62 and amplitude ×10 per step;
M7 = 1,000× M5; 10 s S-minus-P gap = 84 km; 1 mm at 100 km = M3 by the
original Richter definition; a 50×20 km fault slipping 2 m = Mw 7.12;
five M9+ quakes in the instrument record; quiz answers recomputed.

## Honest limits

- **Education only — not a warning service, not a prediction.** Nobody can
  predict the day and place of an earthquake. Follow local authorities and
  your geological survey for real alerts.
- Energy figures are estimates from the standard magnitude–energy relation;
  real radiated energy varies by a factor of a few.
- Wave speeds (P 6 km/s, S 3.5 km/s) are typical crust teaching values; real
  speeds depend on rock and depth, so distances are good estimates, not
  survey measurements. The seismogram is an illustration from arrival times.
- The depth tool shows geometric spreading only — not a shaking forecast.
  Real intensity needs local soil, fault direction and building data.
- Largest-quake magnitudes and yearly frequencies are USGS figures;
  pre-1960 magnitudes are re-measurements and can move by a tenth or two.
  Yearly averages are not a schedule.

## License

MIT — see `LICENSE`.

Built by ADIN — https://adin-company.netlify.app
