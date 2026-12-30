# Installation

Brauchst du nur, wenn du ein ESPHome-Sprachgerät mit Hannah benutzen willst (siehe
[Übersicht](index.md)). Am Ende trägst du alles bequem im Browser ein.

## Was du vorher brauchst

- **Hannah Core ab Version 0.111.2.** Mit älteren Versionen funktionieren deine
  Hannah-Satelliten nicht mehr, sobald das Gateway läuft.
- Einen Linux-Rechner mit Docker. Das kann der sein, auf dem Hannah schon läuft.
- Ein ESPHome-Gerät mit Sprachassistenten (`voice_assistant`) und seinen **API-Key**. Er
  steht in der YAML-Datei des Geräts unter `api:` → `encryption:` → `key:`.
- Das Gerät darf nicht gleichzeitig mit Home Assistant sprechen. Entferne es dort oder
  schalte dort seinen Sprachassistenten ab.

!!! tip "Du installierst Hannah gerade erst?"
    Dann setz im [Builder](../../manual/installation.md) den Haken bei **ESPHome-Gateway**.
    Alles Nötige steht danach schon in deiner `docker-compose.yml`, und du kannst direkt bei
    [Schritt 3](#3-im-browser-einrichten) weitermachen.

## 1. Zwei Dateien anlegen

Lege einen neuen Ordner an, zum Beispiel `hannah-esphome`, und darin eine Datei
`docker-compose.yml`:

```yaml
services:
  esphome-gateway:
    image: ghcr.io/leonie-network/hannah-esphome-gateway:latest
    restart: unless-stopped
    network_mode: host
    volumes:
      - ./config:/config
```

Daneben legst du einen Unterordner `config` an und darin eine Datei `config.yaml`:

```yaml
web:
  password: "hier-ein-eigenes-passwort"
```

Mehr muss nicht drinstehen.

!!! note "Warum `network_mode: host`?"
    So benutzt das Gateway direkt das Netzwerk des Rechners. Nur dann findet es deine
    ESPHome-Geräte von selbst. Die Ports 8098 und 8099 müssen auf dem Rechner frei sein.

## 2. Starten

Im Ordner `hannah-esphome`:

```bash
docker compose up -d
```

## 3. Im Browser einrichten

Öffne `http://<IP-des-Rechners>:8099`. Beim Anmelden ist der Benutzername egal, das
Passwort ist das aus der `config.yaml`. Die Seite ist nicht verschlüsselt, benutze sie nur
in deinem Heimnetz.

### Reiter „Einstellungen“

![Reiter Einstellungen mit den Feldern für Hannah Core, MQTT und Asset-Server](../../assets/img/esphome-gateway/settings.png)

| Feld | Was hineingehört | Pflicht? |
|---|---|---|
| Hannah Core | IP des Rechners, auf dem Core läuft, plus `:50051`, z. B. `192.168.1.5:50051` | Ja |
| MQTT | Adresse (und falls nötig Benutzer und Passwort) **desselben** Brokers, den Hannah benutzt | Empfohlen |
| Asset-Server | Adresse, z. B. `http://192.168.1.5:8080`, und [Token](../asset-server/configuration.md#zugang-fur-die-satelliten-einrichten) | Nur für Töne |

Nach dem Speichern zeigt ein grüner Punkt, dass die Verbindung steht.

### Reiter „Geräte“

![Reiter Geräte mit einem verbundenen Gerät, einem im Netzwerk gefundenen und dem Formular zum manuellen Hinzufügen](../../assets/img/esphome-gateway/devices.png)

1. Dein Gerät erscheint unter **Im Netzwerk gefunden**. Trage den API-Key ein und klicke
   auf **Hinzufügen**.
2. Erscheint es nicht, nimm **Manuell hinzufügen** und gib die IP-Adresse des Geräts ein.
3. Wenn der Punkt neben dem Gerät grün ist, ist es verbunden.

## 4. Raum zuweisen

Weise dem neuen Gerät in der WebUI von Hannah einen Raum zu, wie bei jedem Satelliten
(siehe [Satelliten verwalten](../../manual/satellites.md)). Ohne Raum weiß Hannah nicht,
welches Licht du mit „Mach das Licht an“ meinst.

Fertig. Sag das Wake-Word deines Geräts und probier es aus.

## Das Wake-Word der Hannah-Satelliten

Freiwillig. Dein ESPHome-Gerät kann auf dasselbe Wake-Word hören wie deine
Hannah-Satelliten. Von Haus aus ist das **„Hey Hannah“**. Hast du auf deinem
[Asset Server](../asset-server/index.md) ein eigenes Modell als `wakeword` hochgeladen (und
ihn im Gateway eingetragen), bekommt das ESPHome-Gerät **dein** Wake-Word.

Trage in der YAML-Datei deines Geräts Folgendes ein (ein vorhandener
`micro_wake_word`-Block wird entsprechend geändert) und installiere sie neu auf dem Gerät:

```yaml
micro_wake_word:
  models:
    - model: http://<IP-des-Gateways>:8098/wakeword.json
```

Das Gateway muss dabei laufen, weil ESPHome das Modell beim Bauen herunterlädt. Reagiert
das Gerät zu selten oder zu oft, kannst du unter `model:` zusätzlich
`probability_cutoff:` angeben. Voreingestellt ist `0.9`, kleiner heißt: reagiert leichter.

!!! note "Neues Modell? Neu installieren"
    Das Modell steckt fest im Gerät. Lädst du ein anderes auf den Asset Server, warte fünf
    Minuten und installiere die YAML-Datei neu auf dem Gerät. Ein Neustart reicht nicht.

## Eigenes Gerät bauen

Für selbstgebaute Geräte erzeugt dir der [Builder](builder.md) die fertige Konfiguration.

## Aktualisieren

```bash
docker compose pull
docker compose up -d
```

## Wenn etwas nicht klappt

**Das Gerät wird nicht verbunden.** Unter dem Gerät steht meist der Grund, zum Beispiel ein
falscher API-Key.

**„Speichern fehlgeschlagen: No such file or directory“.** Dem Gateway fehlt sein Ordner:
Es legt Geräte und Einstellungen im Container unter `/config` ab, und dort ist nichts
eingehängt. In deiner `docker-compose.yml` muss beim Gateway stehen:

```yaml
    volumes:
      - ./config:/config
```

Hast du stattdessen ein benanntes Volume (so macht es der
[Builder](../../manual/installation.md)), heißt die Zeile
`- esphome_gateway_data:/config`, und ganz unten in der Datei steht zusätzlich:

```yaml
volumes:
  esphome_gateway_data:
```

Danach `docker compose up -d` und das Gerät noch einmal eintragen.

**Hannah hört zu, antwortet aber nicht.** Prüfe im Reiter „Einstellungen“, ob bei Hannah
Core ein grüner Punkt steht.

**Sonst** helfen die Meldungen des Gateways:

```bash
docker compose logs --tail 100 esphome-gateway
```
