# ESPHome-Gateway

**Bei Bedarf — nur, wenn du schon ein ESPHome-Sprachgerät hast.** Mit den normalen
[Hannah-Satelliten](../satellite/index.md) brauchst du das Gateway nicht. ESPHome ist eine
verbreitete Firmware für selbstgebaute und fertige Smart-Home-Geräte; das Gateway macht aus
so einem Gerät mit Mikrofon und Lautsprecher (zum Beispiel dem Home Assistant Voice PE)
einen Satelliten für Hannah.

!!! warning "Noch experimentell"
    Erprobt ist das Gateway bisher nur mit einem einzigen Gerät. Wenn du ein anderes hast:
    probier es aus und berichte, ob es klappt oder nicht, als
    [Issue auf GitHub](https://github.com/Leonie-Network/hannah-esphome-gateway/issues).

Am ioBroker und am ioBroker-Adapter musst du dafür **nichts** einstellen. Das Gerät taucht
in Hannah wie jeder andere Satellit auf.

## Was geht

| Funktion | Braucht zusätzlich |
|---|---|
| Wake-Word oder Taste, Befehl sprechen, Antwort hören | — |
| Ansagen und Benachrichtigungen | — |
| Lautstärke und Stummschalten von Hannah aus | MQTT |
| Rückfragen ohne neues Wake-Word | MQTT |
| Timer-Jingle, Weckton, Hinweistöne | MQTT und [Asset Server](../asset-server/index.md) |
| Dasselbe Wake-Word wie deine Hannah-Satelliten („Hey Hannah“ oder dein eigenes) | das Gerät neu flashen, siehe [Installation](installation.md#das-wake-word-der-hannah-satelliten) |
| Farben am LED-Ring wie beim Hannah-Satelliten | passende Geräte-Konfiguration |

MQTT ist der „Nachrichtenverteiler“, über den Hannah mit ihren Satelliten spricht. Du hast
ihn schon, denn Core benutzt ihn auch.

## Hannah-Satellit oder ESPHome-Gerät?

**Kurz gesagt:** Willst du alles, was Hannah kann, nimm den
[Hannah-Satelliten](../satellite/index.md), auch wenn du gern selbst bastelst. Das Gateway ist
für dich, wenn du schon ein ESPHome-Gerät hast oder ganz eigene Bauteile verwenden möchtest.

| | Hannah-Satellit | ESPHome-Gerät |
|---|---|---|
| Aufbau (einmalig) | [Platine bestellen](../satellite/pcb-order.md), dazu Lautsprecher und Antenne besorgen, ein Kabel anlöten, Gehäuse drucken, einmal flashen | **Fertiggerät:** kaufen und einstecken. **[Selbstbau](builder.md):** Board, Mikrofon, Verstärker und Lautsprecher besorgen, selbst verdrahten oder löten, ein Gehäuse finden, Konfiguration erzeugen und flashen |
| Anmelden | Auto-Discovery, kein Zusatzschritt | einmalig im Gateway registrieren (wird meist von selbst gefunden, API-Key eintragen) |
| Antworten und Ansagen | beginnen sofort | beginnen etwas später |
| Freie Wahl der Bauteile | nein | ja |
| Zusätzlicher Dienst nötig | nein | ja, das Gateway |
| Reifegrad | für den Alltag gebaut | experimentell |
| Mikrofone | 4, mit einstellbarer Vorzugsrichtung | je nach Gerät |
| Wake-Word, Antworten, Ansagen, Rückfragen | ja | ja |
| Timer, Wecker, Hinweistöne | ja | ja |
| Eigenes Wake-Word vom Asset Server | ja, ein Neustart genügt | ja, Gerät neu installieren |
| [Musik über Music Assistant](../../manual/music.md) | ja | nein |
| Raumklima (Temperatur, Feuchte, Luftqualität) | ja, eingebauter Sensor | nein |
| Anwesenheit über Bluetooth (BLE) | ja | nein |
| Firmware-Updates | aus der Hannah-WebUI | über das ESPHome-Dashboard |

„Nein“ beim ESPHome-Gerät heißt: Das Gateway reicht es nicht an Hannah weiter, auch wenn das
Gerät selbst es könnte.

Zur Einrichtung siehe [Installation](installation.md).
