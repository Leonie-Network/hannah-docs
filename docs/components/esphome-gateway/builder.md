# Eigenes Gerät bauen

**Nur, wenn du dein Sprachgerät selbst baust.** Das ist echtes Basteln: Bauteile besorgen,
verdrahten, vielleicht löten, ein Gehäuse finden. Hast du ein fertiges ESPHome-Gerät
(zum Beispiel den Home Assistant Voice PE), brauchst du diese Seite nicht: Dort reicht die
[Installation](installation.md), und wenn du magst
[das Wake-Word der Hannah-Satelliten](installation.md#das-wake-word-der-hannah-satelliten).

Du gibst an, was an deinem Gerät dran ist, und bekommst die fertige Konfigurationsdatei (eine
„YAML“-Datei). Deine Eingaben bleiben in deinem Browser, nichts wird irgendwohin geschickt.

## Was du brauchst

- Ein **ESP32-S3**-Board **mit PSRAM** (zusätzlicher Speicher, steht in der Artikelbeschreibung,
  z. B. „N16R8“)
- Ein **I2S-Mikrofon**, z. B. INMP441. Seinen Anschluss **L/R** legst du auf **GND**.
- Einen **I2S-Verstärker** mit Lautsprecher, z. B. MAX98357A
- Wenn du magst: einen LED-Ring (WS2812) und Taster. Jeder Taster kommt zwischen seinen
  Pin und **GND**.

Andere Bauteile, etwa analoge Mikrofone oder andere Chips, kann der Builder nicht.

## Builder

<style>
.hannah-esphome-builder{font-family:system-ui,-apple-system,sans-serif}
.hannah-esphome-builder [hidden]{display:none !important}
.hannah-esphome-builder fieldset{border:1px solid var(--md-default-fg-color--lightest,#c7d0da);border-radius:8px;margin:0 0 16px;padding:12px 16px}
.hannah-esphome-builder legend{font-weight:600;padding:0 4px}
.hannah-esphome-builder label{display:block;margin:8px 0;font-size:.95rem}
.hannah-esphome-builder input:not([type="checkbox"]),
.hannah-esphome-builder select{display:block;width:100%;max-width:420px;margin-top:6px;padding:10px 12px;font-size:1rem;border:1px solid var(--md-default-fg-color--light,#8b96a3);border-radius:6px;background:var(--md-code-bg-color,#f5f5f5);color:var(--md-default-fg-color,#1c2430)}
.hannah-esphome-builder button{background:var(--md-primary-fg-color,#5b4fd1);color:#fff;border:none;border-radius:6px;padding:10px 18px;font-size:1rem;cursor:pointer;margin:8px 8px 0 0}
.hannah-esphome-builder [data-heb="back"],
.hannah-esphome-builder [data-copy-target]{background:var(--md-default-fg-color--lightest,#c7d0da);color:var(--md-default-fg-color,#1c2430)}
.hannah-esphome-builder [data-heb="errors"]{background:#fdecea;color:#611a15;border-radius:8px;padding:12px 16px;margin:12px 0}
.hannah-esphome-builder pre{max-height:420px;overflow:auto}
</style>

<div class="hannah-esphome-builder" id="hannah-esphome-builder">

<div data-heb="step1">

<fieldset>
<legend>Schritt 1 von 2: Dein Gerät</legend>
<label>Name, z. B. Küche<input type="text" data-heb="name" placeholder="Küche"></label>
<label>Name deines WLANs<input type="text" data-heb="wifi-ssid" autocomplete="off"></label>
<label>WLAN-Passwort<input type="password" data-heb="wifi-password" autocomplete="new-password"></label>
<label>Speicher deines Boards
<select data-heb="psram">
<option value="octal" selected>N8R8 oder N16R8 (der Normalfall)</option>
<option value="quad">N8R2 oder N4R2</option>
</select></label>
<label>Wake-Word
<select data-heb="wakeword">
<option value="hannah" selected>Wie bei den Hannah-Satelliten („Hey Hannah“ oder dein eigenes)</option>
<option value="nabu">„Okay Nabu“</option>
</select></label>
<div data-heb="gateway-fields">
<label>IP-Adresse des Rechners, auf dem das ESPHome-Gateway läuft<input type="text" data-heb="gateway" placeholder="192.168.1.5"></label>
</div>
</fieldset>

<fieldset>
<legend>Was ist dran?</legend>
<label><input type="checkbox" data-heb="leds"> LED-Ring</label>
<div data-heb="led-fields">
<label>Anzahl der LEDs<input type="number" data-heb="led-count" value="12" min="1" max="300"></label>
</div>
<label><input type="checkbox" data-heb="key-talk"> Sprechtaste</label>
<label><input type="checkbox" data-heb="key-mute"> Stumm-Taste</label>
<label><input type="checkbox" data-heb="key-volume"> Tasten für lauter und leiser</label>
</fieldset>

<button type="button" data-heb="next">Weiter</button>

</div>

<div data-heb="step2" hidden>

<fieldset>
<legend>Schritt 2 von 2: Wo ist was angeschlossen?</legend>
<p>Wähle für jeden Anschluss den Pin („GPIO“-Nummer), an den du ihn gelötet oder gesteckt hast.
Baust du erst noch, kannst du die Vorschläge einfach so verdrahten.</p>
<div data-heb="pins"></div>
</fieldset>

<button type="button" data-heb="back">Zurück</button>
<button type="button" data-heb="generate">Konfiguration erzeugen</button>

</div>

<div data-heb="errors" hidden></div>

<div data-heb="output" hidden>
<p><strong>Fertig.</strong> Lade die Datei <code data-heb="file-name"></code> herunter.</p>
<p><strong>Dein API-Key</strong> (den brauchst du gleich im Gateway):<br><code data-heb="api-key"></code></p>
<pre><code data-heb="yaml"></code></pre>
<button type="button" data-heb="download">Datei herunterladen</button>
<button type="button" data-copy-target='[data-heb="yaml"]'>In Zwischenablage kopieren</button>
</div>

</div>

## Auf das Gerät bringen

1. Richte das **ESPHome Device Builder**-Dashboard ein, falls du es noch nicht hast (siehe
   [Anleitung von ESPHome](https://esphome.io/guides/installing_esphome)). Du brauchst
   **ESPHome 2026.9 oder neuer**: Hast du schon eines, aktualisiere es vorher.
2. Lege dort ein neues Gerät an, ersetze den vorgeschlagenen Inhalt komplett durch deine
   Datei und speichere.
3. Wähle **Install**. Beim allerersten Mal muss das Board per **USB-Kabel** angeschlossen
   sein, danach geht es über WLAN.

Nimmst du das Wake-Word der Hannah-Satelliten, muss das ESPHome-Gateway dabei schon laufen.

Danach fügst du das Gerät im Gateway mit dem API-Key hinzu (siehe
[Installation, Reiter „Geräte“](installation.md#reiter-gerate)).

!!! tip "Datei aufheben"
    In der Datei stehen dein WLAN-Passwort und der API-Key. Bewahre sie auf und gib sie
    nicht weiter. Lädst du die Seite neu, erzeugt der Builder einen **neuen** API-Key.
