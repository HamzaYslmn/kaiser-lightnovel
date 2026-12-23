# Part V — Writer's reference

## 21. Cheat sheet — what 100 Wh buys

| Effect | Result on 100 Wh | Note |
|--------|------------------|------|
| Light (250 lm) | ~12 hours @ 10% | a practised villager; scales with efficiency |
| Boil water → steam | ~140 ml (from 20 °C) @ 100% | full vaporization |
| Freeze water, naive | ~0.86 kg | dump the heat straight out |
| Freeze water, compressor | ~2.6 kg | COP 3, **the engineer's trick** |
| Heal tissue | ~72 g @ 100% | barely a small wound closed |
| Bring water to the boil | ~1 litre @ 100% | heat is dear; wood does it |
| Kinetic force | ~144 kJ @ 40% | a mage's hundred-odd stones at 1 kJ, if he could carry them |
| Sound | 1 kW of it is ~119 dB at 10 m | deafening is cheap |
| Shaft work | 36 Wh @ 36% | ~36 W from a 100 W feed |
| Animate a grinder | hours | one joint; a biped's CPU bill is ~1000× |
| Electricity | 100 mA shock, ~30 kV/cm arc | **not understood in-world** |
| Create matter | **~0** | 1 g ≈ 25 GWh |

## 22. Worked formulas

**A caster:**
```
useful_W = draw * efficiency          # mage 2100 * 0.35 = 730 W
act_J    = useful_W * 3               # a plain act: 2.2 kJ
great_J  = useful_W * 10              # ten seconds of winding: 7.3 kJ
empty_s  = reserve_Wh * 3600 / draw   # 360 Wh → 620 s flat out
```
How the three numbers grow is in [§5](fundamentals.md#5-what-separates-casters), with the proof in
`irklar.py`.

**Light** (Unstructured, 10%):
```
light_W = 250 lm / 300           # ~0.83 W
hours   = 100 * 0.10 / light_W   # ≈ 12
```

**Ward** (a mage's front, cf. `siper.py`):
```
arrow_J = 49                     # ½·0.020·70², two on one patch stop at 120 J
store_J = 120 * 50               # 50 patches = 6 kJ
raise_s = store_J / 730          # 8 s of winding
hold_W  = store_J * 0.05 / 0.35  # 860 W of his 2.1 kW; all round 4× = 3.4 kW, too much
```

**[Forced grip](fundamentals.md#6-the-three-laws):** `seconds = useful_Wh * 3600 / useful_W`.

**Medical:** 100 Wh × 3.6 ÷ 5 kJ/g ≈ 72 g at 100%.

**Ice:**
```
Wh_per_kg = (4.18*20 + 334) / 3.6   # cool 20 K, then freeze ≈ 116
naive     = 100 / 116               # ≈ 0.86 kg
cop3      = 100 * 3 / 116           # ≈ 2.6 kg
```

**[Refill](fundamentals.md#3-regeneration):** an 80 Wh human gets back 80 × 2/7 ≈ 23 Wh on an ordinary day.
An Ocak Kanlı gets back a seventh of the reserve every **hour**.

## 23. Open threads

The proofs are in `magics/`:

| Thread | Reduces to | Proof |
|--------|-----------|-------|
| Sound | `I = P/4πr²` → `SPL = 10·log₁₀(I/I₀)`; −6 dB per doubling | `ses.py` |
| Motive power | peak `τ = F·r`, stroke work `2Fr`, shaft `τ̄·ω` | `motor.py` |
| Animation | muscle `τ = load·arm`, `P = τω·duty ÷ η`; CPU `DOF × rate × sensing` | `animasyon.py`, `robot.py` |
| Sensing | Rayleigh `1.22 λ/D`; passive ∝ r⁻², active ∝ r⁻⁴ | `mercek.py` |
| Alteration | plastic work `W = σ·ε·V`; fracture `W = γ·A` | `alter.py` |
| Storage crystal | [§18](crystals.md#18-storage-crystals--the-mana-economy) | `kristal.py` |
| Electricity | `P = V·I`; ~100 mA lethal; ~30 kV/cm arc | `elektrik.py` |

**Deliberately left open:**

- **Electricity as revolution.** Arc welding, electrolysis, the telegraph and electrochemistry are
  **Kaiser's long game**.
