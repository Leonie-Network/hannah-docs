# Satelliten verwalten

!!! note "Nicht zu verwechseln mit dem Satellite Manager im ioBroker-Adapter"
    Diese Seite beschreibt die **WebUI-seitige** Satellitenverwaltung — Zuordnung zu
    Nutzern und Räumen, FollowUp, Firmware-Updates anstoßen, Satelliten löschen. Das
    **Flashen** neuer Satelliten und das Neuschreiben ihrer WLAN-/MQTT-Einstellungen
    (NVS-Rewrite) läuft dagegen über den
    [Satellite Manager im ioBroker-Adapter](../components/iobroker-adapter/usage.md#satellite-manager).
    Beide Werkzeuge ergänzen sich, sie konkurrieren nicht.

Unter **Satelliten** siehst du alle Satelliten, die sich jemals bei Hannah gemeldet
haben — als Tabelle (Desktop) oder Kartenliste (Mobil). Mit Trust-Level < 10 siehst du
nur die dir gehörenden Satelliten.

## Was du hier siehst und tun kannst

| Spalte/Feld | Bedeutung |
|---|---|
| Status-Punkt | Grau = offline, Grün = online, Gelb/Amber = online, aber Update verfügbar |
| Gerät | Die feste Geräte-ID, nicht änderbar |
| Anzeigename | Frei wählbarer Name, sofort per Eingabefeld + ↵ speicherbar |
| Zugewiesener Raum | Der Raum, dem dieser Satellit für Ansagen/Automatisierungen zugeordnet ist |
| Besitzer | Welcher Nutzer diesen Satelliten "besitzt" (relevant z. B. für Trust-Level-Checks) — ab Trust 10 änderbar, sonst nur lesbar |
| FollowUp | An/Aus — siehe unten |
| Zuletzt gesehen | Zeitpunkt der letzten Kontaktaufnahme |
| Firmware | Nur ab Trust 10 sichtbar: aktuelle Version, plus Update-Button falls verfügbar |

![Satelliten-Übersicht mit Raum-, Besitzer- und Firmware-Spalten](../assets/screenshots/manual/satellites-table.png)

**Raum-Diskrepanz**: Meldet sich ein Satellit mit einem anderen Raum, als ihm hier
zugewiesen ist (z. B. weil er per NVS-Rewrite umgezogen wurde), erscheint ein gelber
Warnhinweis "Meldet sich als: *Raum*" direkt neben dem Raum-Feld — ein Hinweis, dass die
Zuordnung hier noch nachgezogen werden sollte.

**FollowUp** (`smalltalk_followup_listen`): ist das an, hört der Satellit nach einer
Hannah-Antwort noch kurz weiter zu, ohne dass du das Wake-Word erneut sagen musst — nützlich
für kurze Rückfragen/Dialoge, kostet aber etwas Reaktionszeit und kann in lauten Räumen zu
Fehlauslösungen führen. Aus ist der sichere Standard.

**Löschen** (Trust ≥ 10, mit Bestätigungsdialog) entfernt den Satelliten komplett aus
Hannah — er kann sich danach jederzeit neu registrieren, taucht dann aber wieder als
unzugeordnet (kein Besitzer, kein Raum) auf.

## Was der LED-Ring anzeigt

Der Leuchtring am Satelliten zeigt dir, was Hannah gerade tut und ob etwas auf dich wartet.
Ist er aus, ist alles in Ordnung: Der Satellit wartet darauf, dass du ihn ansprichst.

| Anzeige | Bedeutung |
|---|---|
| Aus | Bereit |
| Weißes Lauflicht | Der Satellit startet |
| Blau, dreht sich | Hannah hört dir zu |
| Blau, pulsiert | Hannah verarbeitet, was du gesagt hast |
| Grün, pulsiert | Hannah spricht |
| Rot, dauerhaft | Das Mikrofon ist stummgeschaltet |
| **Gelb, dauerhaft** | **Eine Nachricht wartet auf dich** |
| Türkis, wird kürzer | Ein Timer läuft, siehe [Wecker und Timer](alarms.md#restzeit-auf-dem-led-ring) |
| Weißer Balken, nur kurz | Die eingestellte Lautstärke |

**Das gelbe Licht ist keine Störung.** Frag Hannah einfach: *"Habe ich Nachrichten?"* (vorher
wie gewohnt das Wake-Word sagen). Sie liest dir alles vor, was offen ist, danach geht das
Licht aus. Das gelbe Licht erscheint nur auf Satelliten, bei denen du als Besitzer
eingetragen bist.

Nachrichten können von anderen Personen in deinem Haushalt kommen oder von Hannah selbst.
Nutzer mit Trust-Level 10 bekommen zum Beispiel eine, wenn ein Update länger als 24 Stunden
aussteht.

Bleibt der Ring immer dunkel, auch wenn du mit Hannah sprichst, kann seine Helligkeit auf 0
stehen. Du stellst sie pro Satellit im
[Satellite Manager des ioBroker-Adapters](../components/iobroker-adapter/usage.md#satellite-manager)
ein.

## Firmware-Updates

Ist eine neuere Firmware verfügbar, zeigt die Firmware-Spalte (nur Trust ≥ 10) einen
Update-Button mit Zielversion an. Ein Klick stößt das Update über den
[Update-Server](../components/update-server/index.md) an — der Satellit lädt es selbst
herunter und installiert es per OTA, ganz ohne physischen Zugriff.

!!! tip "Zwei Wege zum gleichen Ziel"
    Firmware-Updates lassen sich sowohl hier in der WebUI als auch direkt im
    [Satellite Manager des ioBroker-Adapters](../components/iobroker-adapter/usage.md#satellite-manager)
    anstoßen. Beide lösen denselben OTA-Vorgang aus — nimm, was gerade griffbereit ist.
