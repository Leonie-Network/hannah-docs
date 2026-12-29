// Builds an ESPHome config for a self-built voice device. Mirrors esphome/example.yaml of
// hannah-esphome-gateway: change both together. Everything runs in the browser.
(function () {
  "use strict";

  // Freely usable on an ESP32-S3 module: without flash and PSRAM, USB, serial log and strapping pins
  var PINS = [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21, 38, 39, 40, 41, 42, 47, 48];

  // key, label, default pin, when it is needed
  var PIN_FIELDS = [
    ["micWs", "Mikrofon: WS", 4],
    ["micSck", "Mikrofon: SCK", 5],
    ["micData", "Mikrofon: SD (Daten)", 6],
    ["ampWs", "Verstärker: LRC", 15],
    ["ampBclk", "Verstärker: BCLK", 16],
    ["ampData", "Verstärker: DIN", 17],
    ["ring", "LED-Ring: DIN", 48, "leds"],
    ["talk", "Sprechtaste", 7, "keyTalk"],
    ["mute", "Stumm-Taste", 9, "keyMute"],
    ["volUp", "Lauter-Taste", 10, "keyVolume"],
    ["volDown", "Leiser-Taste", 11, "keyVolume"],
  ];

  function neededPins(sel) {
    return PIN_FIELDS.filter(function (field) { return !field[3] || sel[field[3]]; });
  }

  // YAML double-quoted string
  function yq(value) {
    return '"' + String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
  }

  function slug(name) {
    var text = name.toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return text.slice(0, 31).replace(/-+$/, "");
  }

  function validate(sel) {
    var errors = [];
    if (!slug(sel.name)) errors.push("Gib dem Gerät einen Namen.");
    if (!sel.wifiSsid) errors.push("Der Name deines WLANs fehlt.");
    if (sel.wifiPassword.length < 8) errors.push("Das WLAN-Passwort fehlt oder ist zu kurz (mindestens 8 Zeichen).");
    if (sel.wakeWord === "hannah" && !/^[A-Za-z0-9.-]+$/.test(sel.gateway)) {
      errors.push("Für das Hannah-Wake-Word braucht es die IP-Adresse des Gateways, ohne http:// und ohne Port.");
    }
    if (sel.leds && !(sel.ledCount >= 1 && sel.ledCount <= 300)) errors.push("Gib an, wie viele LEDs der Ring hat.");
    var used = {};
    neededPins(sel).forEach(function (field) {
      var pin = sel.pins[field[0]];
      if (used[pin]) errors.push("GPIO" + pin + " ist doppelt belegt: " + used[pin] + " und " + field[1] + ".");
      used[pin] = field[1];
    });
    return errors;
  }

  function ringOn(lines, indent, colorBrightness, red, green, blue, effect) {
    [
      "- light.turn_on:",
      "    id: ring",
      "    brightness: !lambda return id(led_brightness).state / 100.0f;",
      "    color_brightness: " + colorBrightness + "%",
      "    red: " + red + "%",
      "    green: " + green + "%",
      "    blue: " + blue + "%",
      "    effect: " + effect,
    ].forEach(function (line) { lines.push(indent + line); });
  }

  function button(lines, name, pin, action) {
    lines.push(
      "  - platform: gpio",
      "    name: " + name,
      "    pin:",
      "      number: GPIO" + pin,
      "      mode: INPUT_PULLUP",
      "      inverted: true",
      "    on_press:"
    );
    action.forEach(function (line) { lines.push("      " + line); });
  }

  // sel: the form; secrets: {apiKey, otaPassword}
  function buildYaml(sel, secrets) {
    var leds = sel.leds, pins = sel.pins, out = [];
    function add() { out.push.apply(out, arguments); }
    // a line that only devices with a LED ring get
    function led() { if (leds) add.apply(null, arguments); }

    add(
      "# Erzeugt mit dem ESPHome-Builder aus dem Hannah-Handbuch.",
      "# Enthält dein WLAN-Passwort: nicht weitergeben.",
      "",
      "esphome:",
      "  name: " + slug(sel.name),
      "  friendly_name: " + yq(sel.name)
    );
    led(
      "  on_boot:",
      "    priority: -100 # only now the ring may be written to, earlier it crashes",
      "    then:",
      "      - globals.set:",
      "          id: booted",
      '          value: "true"',
      "      - globals.set:",
      "          id: last_volume",
      "          value: !lambda return id(player).volume;",
      "      - script.execute: ring_idle",
      "",
      "globals:",
      "  - id: booted",
      "    type: bool",
      '    initial_value: "false"',
      "  - id: showing_volume",
      "    type: bool",
      '    initial_value: "false"',
      "  - id: last_volume",
      "    type: float",
      '    initial_value: "0"'
    );
    add(
      "",
      "esp32:",
      "  board: esp32-s3-devkitc-1",
      "  framework:",
      "    type: esp-idf",
      "",
      "psram:",
      "  mode: " + sel.psram,
      "  speed: 80MHz",
      "",
      "logger:",
      "",
      "api:",
      "  encryption:",
      "    key: " + yq(secrets.apiKey),
      "",
      "ota:",
      "  - platform: esphome",
      "    password: " + yq(secrets.otaPassword),
      "",
      "wifi:",
      "  ssid: " + yq(sel.wifiSsid),
      "  password: " + yq(sel.wifiPassword),
      "",
      "i2s_audio:",
      "  - id: i2s_mic",
      "    i2s_lrclk_pin: GPIO" + pins.micWs,
      "    i2s_bclk_pin: GPIO" + pins.micSck,
      "  - id: i2s_amp",
      "    i2s_lrclk_pin: GPIO" + pins.ampWs,
      "    i2s_bclk_pin: GPIO" + pins.ampBclk,
      "",
      "microphone:",
      "  - platform: i2s_audio",
      "    id: mic",
      "    i2s_audio_id: i2s_mic",
      "    adc_type: external",
      "    i2s_din_pin: GPIO" + pins.micData,
      "    channel: left",
      "    sample_rate: 16000",
      "    bits_per_sample: 32bit",
      "",
      "speaker:",
      "  - platform: i2s_audio",
      "    id: amp",
      "    i2s_audio_id: i2s_amp",
      "    dac_type: external",
      "    i2s_dout_pin: GPIO" + pins.ampData,
      "    sample_rate: 48000",
      "    channel: mono",
      "",
      "media_player:",
      "  - platform: speaker",
      "    id: player",
      "    name: Speaker",
      "    announcement_pipeline:",
      "      speaker: amp",
      "      format: WAV"
    );
    led(
      "    on_announcement:",
      "      - script.execute: ring_speaking",
      "    on_state: # show a changed volume",
      "      - if:",
      "          condition:",
      "            lambda: return id(booted) && id(player).volume != id(last_volume);",
      "          then:",
      "            - globals.set:",
      "                id: last_volume",
      "                value: !lambda return id(player).volume;",
      "            - script.execute: ring_volume",
      "    on_idle:",
      "      - script.execute: ring_idle"
    );
    add(
      "",
      "micro_wake_word:",
      "  microphone: mic",
      "  models:",
      sel.wakeWord === "hannah"
        ? "    - model: http://" + sel.gateway + ":8098/wakeword.json"
        : "    - model: okay_nabu",
      "  on_wake_word_detected:",
      "    - script.execute:",
      "        id: talk",
      "        wake_word: !lambda return wake_word;",
      "",
      "voice_assistant:",
      "  id: va",
      "  microphone:",
      "    microphone: mic",
      "    gain_factor: 4",
      "  media_player: player",
      "  micro_wake_word:",
      "  on_client_connected:",
      "    - micro_wake_word.start:"
    );
    led("    - script.execute: ring_idle");
    add("  on_client_disconnected:", "    - micro_wake_word.stop:");
    led(
      "  on_listening:",
      "    - script.execute: ring_listening",
      "  on_stt_vad_end:",
      "    - script.execute: ring_thinking"
    );
    add(
      "  on_end:",
      "    - wait_until:",
      "        not:",
      "          voice_assistant.is_running:",
      "    - micro_wake_word.start:"
    );
    led(
      "    - wait_until: # let the answer and the error colour finish",
      "        and:",
      "          - not:",
      "              media_player.is_announcing:",
      "          - not:",
      "              script.is_running: ring_error",
      "    - script.execute: ring_idle",
      "  on_error:",
      "    - script.execute: ring_error"
    );
    add("", "button:", "  - platform: restart", "    name: Restart");

    if (sel.keyTalk || sel.keyMute || sel.keyVolume) {
      add("", "binary_sensor:");
      if (sel.keyMute) button(out, "Mute Button", pins.mute, ["- switch.toggle: mute"]);
      if (sel.keyTalk) button(out, "Talk Button", pins.talk, ["- script.execute:", "    id: talk", '    wake_word: ""']);
      if (sel.keyVolume) {
        button(out, "Volume Up", pins.volUp, ["- script.execute:", "    id: volume_step", "    step: 10"]);
        button(out, "Volume Down", pins.volDown, ["- script.execute:", "    id: volume_step", "    step: -10"]);
      }
    }

    add(
      "",
      "switch:",
      "  - platform: template",
      "    id: mute",
      "    name: Mute",
      "    optimistic: true",
      "    restore_mode: RESTORE_DEFAULT_OFF"
    );
    led(
      "    on_turn_on:",
      "      - script.execute: ring_idle",
      "    on_turn_off:",
      "      - script.execute: ring_idle",
      "  - platform: template",
      "    id: notifications",
      "    name: Notifications Pending",
      "    optimistic: true",
      "    restore_mode: ALWAYS_OFF",
      "    on_turn_on:",
      "      - script.execute: ring_idle",
      "    on_turn_off:",
      "      - script.execute: ring_idle",
      "",
      "number:",
      "  - platform: template",
      "    id: led_brightness",
      "    name: LED Brightness",
      "    min_value: 0",
      "    max_value: 100",
      "    step: 1",
      "    initial_value: 100",
      "    restore_value: true",
      "    optimistic: true",
      "    on_value:",
      "      - script.execute: ring_idle",
      "",
      "light:",
      "  - platform: esp32_rmt_led_strip",
      "    id: ring",
      "    name: LED Ring",
      "    pin: GPIO" + pins.ring,
      "    num_leds: " + sel.ledCount,
      "    chipset: WS2812",
      "    rgb_order: GRB",
      "    gamma_correct: 1.0",
      "    default_transition_length: 0s",
      "    effects:",
      "      - addressable_lambda: # breathing",
      "          name: Pulse",
      "          update_interval: 20ms",
      "          lambda: |-",
      "            const float level = 0.625f + 0.375f * sinf(6.2832f * (millis() % 2000) / 2000.0f);",
      "            it.all() = Color(static_cast<uint8_t>(current_color.r * level), static_cast<uint8_t>(current_color.g * level),",
      "                             static_cast<uint8_t>(current_color.b * level));",
      "      - addressable_lambda: # a short arc going round",
      "          name: Spin",
      "          update_interval: 20ms",
      "          lambda: |-",
      "            const int leds = it.size();",
      "            const int center = (millis() % 1600) * leds / 1600;",
      "            const uint8_t scale[] = {255, 128, 43};",
      "            it.all() = Color::BLACK;",
      "            for (int d = -2; d <= 2; d++) {",
      "              const uint8_t s = scale[d < 0 ? -d : d];",
      "              it[(center + d + leds) % leds] = Color(current_color.r * s / 255, current_color.g * s / 255,",
      "                                                     current_color.b * s / 255);",
      "            }",
      "      - addressable_lambda: # the volume as a bar",
      "          name: Volume",
      "          update_interval: 20ms",
      "          lambda: |-",
      "            const float volume = id(player).volume;",
      "            const float percent = volume <= 0.0f ? 0.0f : 100.0f * powf(10.0f, (volume - 1.0f) * 2.45f);",
      "            const int lit = static_cast<int>((percent * it.size() + 50.0f) / 100.0f);",
      "            it.all() = Color::BLACK;",
      "            for (int i = 0; i < lit && i < it.size(); i++) {",
      "              it[i] = current_color;",
      "            }"
    );

    add(
      "",
      "script:",
      "  # A device does not listen while it plays: stop the sound first",
      "  - id: talk",
      "    mode: single",
      "    parameters:",
      "      wake_word: string",
      "    then:",
      "      - if:",
      "          condition:",
      "            media_player.is_announcing:",
      "          then:",
      "            - media_player.stop:",
      "                id: player",
      "                announcement: true",
      "            - wait_until:",
      "                condition:",
      "                  and:",
      "                    - not:",
      "                        media_player.is_announcing:",
      "                    - not:",
      "                        voice_assistant.is_running:",
      "                timeout: 2s",
      "      - voice_assistant.start:",
      "          wake_word: !lambda return wake_word;"
    );
    if (sel.keyVolume) {
      add(
        "  # 10 % per key press, on the same curve as Hannah",
        "  - id: volume_step",
        "    parameters:",
        "      step: int",
        "    then:",
        "      - media_player.volume_set:",
        "          id: player",
        "          volume: !lambda |-",
        "            const float volume = id(player).volume;",
        "            float percent = volume <= 0.0f ? 0.0f : 100.0f * powf(10.0f, (volume - 1.0f) * 2.45f);",
        "            percent = clamp(roundf(percent) + step, 0.0f, 100.0f);",
        "            return percent <= 0.0f ? 0.0f : fmaxf(0.01f, 1.0f + log10f(percent / 100.0f) / 2.45f);"
      );
      led("      - script.execute: ring_volume");
    }
    if (leds) {
      add(
        "  - id: ring_volume",
        "    mode: restart",
        "    then:",
        "      - globals.set:",
        "          id: showing_volume",
        '          value: "true"'
      );
      ringOn(out, "      ", 24, 100, 100, 100, "Volume");
      add(
        "      - delay: 1500ms",
        "      - globals.set:",
        "          id: showing_volume",
        '          value: "false"',
        "      - if:",
        "          condition:",
        "            media_player.is_announcing:",
        "          then:",
        "            - script.execute: ring_speaking",
        "          else:",
        "            - if:",
        "                condition:",
        "                  voice_assistant.is_running:",
        "                then:",
        "                  - script.execute: ring_listening",
        "                else:",
        "                  - script.execute: ring_idle",
        "  - id: ring_listening",
        "    then:"
      );
      ringOn(out, "      ", 31, 0, 0, 100, "Pulse");
      add("  - id: ring_thinking", "    then:");
      ringOn(out, "      ", 24, 0, 0, 100, "Spin");
      add("  - id: ring_speaking", "    then:");
      ringOn(out, "      ", 27, 0, 100, 0, "Pulse");
      add("  - id: ring_error", "    mode: restart", "    then:");
      ringOn(out, "      ", 31, 100, 0, 0, "None");
      add(
        "      - delay: 2s",
        "      - script.execute: ring_idle",
        "  - id: ring_idle # muted: dim red, unread messages: dim yellow, otherwise off",
        "    then:",
        "      - if:",
        "          condition:",
        "            lambda: return id(booted) && !id(showing_volume);",
        "          then:",
        "            - if:",
        "                condition:",
        "                  switch.is_on: mute",
        "                then:"
      );
      ringOn(out, "                  ", 5, 100, 0, 0, "None");
      add(
        "                else:",
        "                  - if:",
        "                      condition:",
        "                        switch.is_on: notifications",
        "                      then:"
      );
      ringOn(out, "                        ", 6, 100, 83, 0, "None");
      add("                      else:", "                        - light.turn_off: ring");
    }
    return out.join("\n") + "\n";
  }

  function randomBytes(length) {
    var bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    return bytes;
  }

  function newSecrets() {
    return {
      apiKey: btoa(String.fromCharCode.apply(null, randomBytes(32))),
      otaPassword: Array.from(randomBytes(16), function (b) { return b.toString(16).padStart(2, "0"); }).join(""),
    };
  }

  function init() {
    var root = document.getElementById("hannah-esphome-builder");
    if (!root) return;
    function get(key) { return root.querySelector('[data-heb="' + key + '"]'); }

    var list = get("pins");
    PIN_FIELDS.forEach(function (field) {
      var label = document.createElement("label");
      label.textContent = field[1];
      var select = document.createElement("select");
      select.setAttribute("data-pin", field[0]);
      PINS.forEach(function (pin) {
        var option = new Option("GPIO" + pin, pin);
        option.defaultSelected = pin === field[2];
        select.appendChild(option);
      });
      label.appendChild(select);
      label.setAttribute("data-needs", field[3] || "");
      list.appendChild(label);
    });

    function read() {
      var sel = {
        name: get("name").value.trim(),
        wifiSsid: get("wifi-ssid").value,
        wifiPassword: get("wifi-password").value,
        psram: get("psram").value,
        wakeWord: get("wakeword").value,
        gateway: get("gateway").value.trim(),
        leds: get("leds").checked,
        ledCount: parseInt(get("led-count").value, 10),
        keyTalk: get("key-talk").checked,
        keyMute: get("key-mute").checked,
        keyVolume: get("key-volume").checked,
        pins: {},
      };
      list.querySelectorAll("select").forEach(function (select) {
        sel.pins[select.getAttribute("data-pin")] = Number(select.value);
      });
      return sel;
    }

    var errorBox = get("errors"), output = get("output"), code = get("yaml"), secrets = null;

    function show(errors) {
      errorBox.hidden = errors.length === 0;
      errorBox.textContent = errors.join(" ");
    }

    function sync() {
      var sel = read();
      get("led-fields").hidden = !sel.leds;
      get("gateway-fields").hidden = sel.wakeWord !== "hannah";
      list.querySelectorAll("label").forEach(function (label) {
        var needs = label.getAttribute("data-needs");
        label.hidden = Boolean(needs) && !sel[needs];
      });
      output.hidden = true; // what is shown no longer matches the form
    }

    function step(number) {
      get("step1").hidden = number !== 1;
      get("step2").hidden = number !== 2;
      output.hidden = true;
      show([]);
    }

    root.addEventListener("change", sync);
    get("next").addEventListener("click", function () {
      var sel = read();
      // The pins come in the second step, check the rest with the suggested ones
      PIN_FIELDS.forEach(function (field) { sel.pins[field[0]] = field[2]; });
      var errors = validate(sel);
      if (errors.length) return show(errors);
      step(2);
    });
    get("back").addEventListener("click", function () { step(1); });
    get("generate").addEventListener("click", function () {
      var sel = read();
      var errors = validate(sel);
      show(errors);
      if (errors.length) return;
      secrets = secrets || newSecrets(); // the same key as long as the page is open
      code.textContent = buildYaml(sel, secrets);
      get("api-key").textContent = secrets.apiKey;
      get("file-name").textContent = slug(sel.name) + ".yaml";
      output.hidden = false;
      output.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    get("download").addEventListener("click", function () {
      var url = URL.createObjectURL(new Blob([code.textContent], { type: "text/yaml" }));
      var link = document.createElement("a");
      link.href = url;
      link.download = get("file-name").textContent;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
    sync();
  }

  if (typeof module !== "undefined") module.exports = { buildYaml: buildYaml, validate: validate, slug: slug };
  if (typeof document === "undefined") return;
  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);
})();
