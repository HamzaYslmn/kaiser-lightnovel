"""irklar.py — Peoples (Races). Balance canon for docs/world/peoples.md.
Three magic axes: capacity (Wh), throughput (W), efficiency. One curve grows all three (§5).
Birth sets the ceiling, work opens it. Flesh caps the draw: no person passes ~10 kW (§16).
Design law: stronger magic -> fewer, longer-lived, slower to replace.
A person is skilled-but-low-fuel; a crystal-beast is crude-but-high-fuel."""

MORTAL_CEIL_W = 10_000.0   # body channel ceiling (§16); only legends reach it

# ad: (kap taban, kap tavan, debi taban, debi tavan, dis yatkinlik, ic yatkinlik, kas W, omur, nufus sirasi)
IRKLAR = {
    "elf":      (120, 300, 150, 1_000, 3, 1,   800, 500, 4),
    "cuce":     ( 60, 150, 250, 1_900, 3, 2, 1_300, 250, 3),
    "insan":    ( 80, 200, 150, 1_250, 2, 2, 1_000,  75, 2),
    "beastman": ( 30,  60, 500, 2_000, 1, 3, 1_500,  55, 1),
}
VERIM_TAVAN = {1: 0.30, 2: 0.50, 3: 0.70}   # yatkinlik -> verim tavani
KAS_KAT     = {1: 1.5, 2: 2.0, 3: 3.0}      # yatkinlik -> kendi gucunun en fazla kati
YARILANMA   = 2.0                           # her 2 emek yilinda kalan farkin yarisi kapanir

# sinif: (irk, yetenek, dis anlayis, ic anlayis, emek yili: kap, debi, verim, yaslilik)
SINIF = {
    "elf siradan":   ("elf", 1, 0.8, 0.4, 3, 2, 3, 1),
    "elf buyucu":    ("elf", 2, 1, 0.4, 6, 5, 6, 1),
    "elf usta":      ("elf", 4, 1, 0.8, 8, 8, 8, 1),
    "insan siradan": ("insan", 1, 0.4, 0.4, 0, 0, 3, 1),
    "sifaci":        ("insan", 1, 0.4, 0.4, 6, 0, 10, 1),       # icguduyle, hekimlik bilmeden
    "elf sifaci":    ("elf", 1, 0.4, 0.4, 6, 0, 10, 1),
    "asker":         ("insan", 1, 0.4, 0.8, 3, 6, 4, 1),        # 100'de bir
    "sovalye":       ("insan", 1.5, 0.4, 1, 7, 7, 7, 1),
    "buyucu":        ("insan", 2, 0.8, 0.4, 6, 5, 6, 1),        # 1.000'de bir
    "usta":          ("insan", 4, 1, 0.8, 8, 8, 8, 1),          # 10.000'de bir
    "yasli usta":    ("insan", 4, 1, 0.8, 12, 12, 12, 0.5),
    "efsane":        ("insan", 8, 1, 1, 9, 9, 9, 1),            # 100.000'de bir
    "cuce demirci":  ("cuce", 1.5, 0.8, 0.8, 5, 7, 5, 1),
    "cuce usta":     ("cuce", 4, 1, 0.8, 8, 8, 8, 1),
    "saman":         ("beastman", 4, 0.8, 0.8, 8, 1, 8, 1),
    "sampiyon":      ("beastman", 1.5, 0.4, 1, 5, 5, 7, 1),
    "usta savasci":  ("beastman", 4, 0.4, 1, 8, 8, 8, 1),
}
ZIHIN_TAVAN   = max(VERIM_TAVAN.values())   # elle buyu en fazla
DEVRE_TAVAN   = 0.80   # murekkep devre en fazla
VAZGECIS_CARP = 1.5    # vazgecis: tek ise verim x1.5 ...
VAZGECIS_TAVAN = 0.75  # ... ama hic %75'i gecmez

# Synthora: KOLONI. Birey ~5 W (en zayif caster). Echo-kristali muzigiyle ayri castleri FAZA KILITLER:
# mana aktarimi YOK (§6 kapali beden); etkiler ust uste biner. §11 faz-cakismasini muzikle cozen tek halk.
SYNTHORA_BIREY_W = 5.0     # tek synthoranin dogustan debisi
SYNTHORA_BEDEN   = 12      # normal "beden" ~12 birey (ahtapot dokunacli)
SYNTHORA_KRAL    = 500     # kral = ~500 bireyin devasa fuzyonu, kimildamaz
SYNTHORA_ALAN    = "ses"   # ~%100 verim alani (muzik, ses taklidi, enstruman)

# Demografi: (erginlik, ortalama kusak, erginlige_ulasan_cocuk).
# Omur tek basina nufus uretmez; docs/world/peoples.md "Demographic rules" ile ayni sabitler.
DEMOGRAFI = {
    "elf":      (50, 125, 2.1),
    "cuce":     (30,  65, 2.4),
    "insan":    (17,  27, 3.0),
    "beastman": (13,  20, 4.2),
}

# Dolum (§3): hava ve yemek toplanir, her biri tek basina kabi yedi gunde doldurur; kabin boyu fark etmez.
HAVA  = {"olu toprak": 0, "kubbe": 1, "kuyu": 2}
YEMEK = {"ac": 0, "siradan": 1, "mana canavari": 1.5}
DOLUM_VERIM, NEFES_VERIM = 0.20, 0.30   # herkes; nefes ustasi en cok
OCAK_KANLI_KAT = 12                     # her irkta ayni (§20): saatte kabin yedide biri
IKSIR_WH       = 35                     # icene gore degismez, zehirlidir

def dolum_gun(hava="kubbe", yemek="siradan", verim=DOLUM_VERIM):
    """Bos kap kac gunde dolar."""
    return 7 / ((HAVA[hava] + YEMEK[yemek]) * verim / DOLUM_VERIM)

def buyu(taban, tavan, emek_yil):
    """Tek egri: deger tabandan tavana, her YARILANMA yilinda kalan farkin yarisini kapatarak gider."""
    return tavan - (tavan - taban) * 0.5 ** (emek_yil / YARILANMA)

def kisi(irk, yetenek, dis_anlayis, ic_anlayis, e_kap, e_debi, e_verim, yas=1):
    """(kap Wh, debi W, dis verim, ic verim, disariya ise yarar W, kasa eklenen W)"""
    k0, k1, d0, d1, dis, ic, kas, _, _ = IRKLAR[irk]
    kap  = buyu(k0, k1 * yetenek, e_kap)
    debi = min(buyu(d0, d1 * yetenek, e_debi), MORTAL_CEIL_W) * yas
    vd   = buyu(0.01, VERIM_TAVAN[dis] * dis_anlayis, e_verim)
    vi   = buyu(0.01, VERIM_TAVAN[ic] * ic_anlayis, e_verim)
    return kap, debi, vd, vi, debi * vd, min(debi * vi, kas * (KAS_KAT[ic] - 1))

def bosalma_dk(kap_wh, debi_w):
    """Tam debide kap kac dakikada biter."""
    return kap_wh / debi_w * 60

def vazgecis_verim(verim):
    """Vazgecis: tek ise yarim kat fazla verim, %75 tavan."""
    return min(verim * VAZGECIS_CARP, VAZGECIS_TAVAN)

if __name__ == "__main__":
    S = {ad: kisi(*v) for ad, v in SINIF.items()}
    for ad, (kap, debi, vd, vi, dis, ic) in S.items():
        assert debi <= MORTAL_CEIL_W and max(vd, vi) <= ZIHIN_TAVAN < DEVRE_TAVAN, ad
        print(f"{ad:14} {kap:5.0f} Wh {debi:6.0f} W  dis %{vd*100:2.0f} {dis:5.0f} W  "
              f"ic %{vi*100:2.0f} +{ic:4.0f} W  {bosalma_dk(kap, debi):4.1f} dk")
    # peoples.md tablolari (yuvarlak): kap, debi
    for ad, kap, debi in (("elf usta", 1_130, 3_800), ("usta", 760, 4_700), ("cuce usta", 570, 7_100),
                          ("buyucu", 360, 2_100), ("efsane", 1_530, 9_600), ("saman", 230, 2_700)):
        assert abs(S[ad][0] / kap - 1) < 0.02 and abs(S[ad][1] / debi - 1) < 0.02, ad
    assert S["insan siradan"][:2] == (80, 150)
    assert round(bosalma_dk(80, 150)) == 32                   # siradan insan
    assert bosalma_dk(*S["sampiyon"][:2]) < 2                 # beastman sampiyon
    # sifaci (§14): 40 g'lik derin yara kendi basina 18 gun; %15 verimle ~5 gun; beden en cok 4 kat hizlanir
    beden_g = 40 / 18
    ek_g = lambda kap, verim: kap / dolum_gun() * verim * 3600 / 5000
    assert 0.10 < S["sifaci"][2] < 0.20 and 4.5 < 40 / (beden_g + ek_g(S["sifaci"][0], 0.15)) < 5.5
    tavan_g = 3 * beden_g                                     # bir hastaya eklenebilecek en cok doku
    assert ek_g(S["sifaci"][0], 0.15) < tavan_g               # tek hasta bile insan sifaciyi doldurur
    assert ek_g(S["elf sifaci"][0], S["elf sifaci"][2]) > 2 * tavan_g   # elf iki hastaya yeter
    # esit yetenek ve emek: buyude elf insandan ustun, ilk dakikalarda en sert cuce, icte beastman
    E = {irk: kisi(irk, 4, 1, 1, 10, 10, 10) for irk in IRKLAR}
    assert E["elf"][4] > E["insan"][4] and E["cuce"][4] == max(e[4] for e in E.values())
    assert E["beastman"][5] == max(e[5] for e in E.values())
    toplam = {irk: e[0] * e[2] for irk, e in E.items()}       # bir kapla cikan is, Wh
    assert toplam["elf"] == max(toplam.values())
    assert 8.5 < toplam["cuce"] / E["elf"][4] * 60 < 9.5      # elf cuceyi ~9 dk'da gecer
    assert vazgecis_verim(0.50) == 0.75 and vazgecis_verim(0.70) == 0.75   # tavan
    assert dolum_gun() == 3.5 and dolum_gun(yemek="ac") == dolum_gun("olu toprak") == 7
    assert round(dolum_gun(yemek="mana canavari"), 1) == 2.8
    assert round(dolum_gun("kuyu"), 1) == round(dolum_gun(verim=NEFES_VERIM), 1) == 2.3
    en_hizli_saat = dolum_gun("kuyu", "mana canavari", NEFES_VERIM) * 24
    ocak_saat = dolum_gun() * 24 / OCAK_KANLI_KAT
    assert round(en_hizli_saat) == 32 and ocak_saat == 7      # kimse ocak kanliya yaklasamaz
    assert 3 < 1 + 16 / ocak_saat < 3.5                       # uyanik bir gunde uc kaptan fazla
    assert round(IKSIR_WH / S["buyucu"][0], 2) == 0.10        # bir sise buyucunun onda biri
    # Synthora (koloni): eszamanli cikis = birey_sayisi * birey_W (mana havuzu DEGIL, faz-kilit)
    assert SYNTHORA_BEDEN * SYNTHORA_BIREY_W == 60            # 12'lik beden ~60 W
    assert SYNTHORA_KRAL * SYNTHORA_BIREY_W == 2500           # kral ~2.5 kW eszamanli ses
    # skilled-but-low-fuel: kanli kurdun 6 kWh kristali siradan insanin 80 Wh kabinin 75 kati
    assert 6_000 / IRKLAR["insan"][0] == 75
