# Wecker und Timer

Ein **Wecker** klingelt zu einer Uhrzeit, ein **Timer** nach einer Zeitspanne. Für beides
braucht Hannah den [Timer-Dienst](../components/timer/index.md).

Anders als die meisten anderen Einstellungen ist ein Wecker **kein Admin-Thema** —
jeder Nutzer legt seine eigenen Wecker selbst an, auf seiner eigenen Profilseite
(**Mein Konto**). Es gibt keinen Trust-Level, der dafür nötig wäre.

## Anlegen

Im Abschnitt "Wecker" auf **Mein Konto**:

- **Uhrzeit** (Pflicht)
- **Satellit** (Pflicht) — der Satellit, auf dem der Wecker klingelt. Ein Wecker klingelt
  bewusst nicht überall im Haus gleichzeitig, deshalb ist ein Ziel-Satellit
  vorgeschrieben
- **Label** — optionaler freier Text, z. B. "Arbeit"
- **Einmalig** (mit Datum) oder **Wiederkehrend** (mit Wochentags-Auswahl)

Per Sprache geht das genauso: *"Stell mir einen Wecker auf 7 Uhr"*. Nennst du dabei nur
einen Wochentag (z. B. *"Wecker für Montag um 6 Uhr"*), fragt Hannah aktiv nach, ob
daraus gleich eine Mo–Fr-Serie werden soll, statt nur den einen Tag anzulegen.

![Wecker-Abschnitt auf „Mein Konto" mit bestehenden Weckern und Anlegen-Formular](../assets/screenshots/manual/me-alarms.png)

## Timer

Timer stellst du per Sprache:

- *"Stell einen Timer auf 10 Minuten"*
- *"Erinnere mich in 20 Minuten an die Pizza"*

Ein Timer klingelt in dem Raum, in dem du ihn gestellt hast, oder in dem Raum, den du
dabei nennst. Stehen dort mehrere Satelliten, klingeln alle, und du musst nur an einem
stoppen. Nach dem ersten Ton sagt Hannah einmal, welcher Timer abgelaufen ist
(*"Dein Timer ist abgelaufen: Pizza."*), danach klingelt es weiter.

### Restzeit auf dem LED-Ring

Läuft ein Timer, zeigt der LED-Ring der Satelliten, auf denen er klingeln wird, die
Restzeit in **Türkis**. Der Ring ist am Anfang voll und wird immer kürzer.

- Bei langen Timern erscheint die Anzeige erst, wenn noch 30 Minuten übrig sind.
- Laufen mehrere Timer, siehst du den, der als nächster abläuft.
- Während Hannah zuhört oder spricht, pausiert die Anzeige. Bei stummgeschaltetem Mikrofon
  bleibt der Ring rot.
- ESPHome-Geräte zeigen die Restzeit nicht.

Die 30 Minuten änderst du in der WebUI unter **Einstellungen** → Kategorie **ringing**:
`timer_display_max_s`, in Sekunden. Bei `0` wird keine Restzeit angezeigt.

## Verhalten beim Klingeln

- Wecker und Timer klingeln, bis du sie stoppst.
- Der Ton ist abwechselnd laut und leiser. Danach gilt wieder die Lautstärke von vorher.
- Ein Wecker klingelt bewusst auch bei aktivem "Nicht stören" durch — er soll dich ja
  gerade wecken. Ein Timer bleibt auf einem Satelliten mit "Nicht stören" dagegen stumm.
- Nimmst du auf dem Satelliten gerade Wake-Word-Beispiele auf, bleibt er so lange still
  und klingelt danach weiter.
- Spielt der Klingelton aus irgendeinem Grund nicht ab, weicht Hannah automatisch auf
  eine gesprochene Ansage aus, statt stumm zu bleiben.
- Reagiert niemand, hört ein Wecker nach 10 Minuten von selbst auf, ein Timer nach
  2 Minuten.

Beide Zeiten änderst du in der WebUI unter **Einstellungen** → Kategorie **ringing**
(Trust-Level ≥ 10): `alarm_timeout_s` für Wecker und `timer_timeout_s` für Timer, jeweils
in Sekunden. Bei `0` klingelt es ohne Ende, bis jemand stoppt.

Ein einmaliger Wecker löscht sich nach dem Klingeln selbst; ein wiederkehrender
plant automatisch seinen nächsten Termin.

## Stoppen und Verwalten

Ein klingelnder Wecker oder Timer lässt sich auf zwei Wegen beenden:

- **Sprechtaste (PTT) kurz drücken.** Der Ton ist sofort aus, du musst nichts sagen. Das
  geht am Hannah-Satelliten und an einem
  [ESPHome-Gerät](../components/esphome-gateway/index.md) mit Sprechtaste.
- ***"Stopp"* sagen.** Während es klingelt, versteht Hannah das nicht immer auf Anhieb —
  die Taste ist der sichere Weg.

Über *"Zeig mir meine Wecker"* listet Hannah alle bestehenden Wecker auf; per Sprache
lassen sich Wecker auch wieder löschen (bzw. bei einer Serie nur ein einzelner Tag
überspringen).

### Wichtig: kein Trust-Level-Schutz

Anders als man erwarten könnte, ist das **Löschen/Deaktivieren fremder Wecker per
Sprache nicht eingeschränkt**: wer einen Satelliten im Haus anspricht und Datum bzw.
Uhrzeit eines Weckers trifft, kann diesen Wecker beenden oder für diesen Tag aussetzen —
unabhängig davon, wem er gehört. Das ist bewusst so gebaut (jemand soll einen fremden,
störenden Wecker auch ohne Zugriff auf dessen Account abstellen können), sieht auf den
ersten Blick aber wie ein Berechtigungsproblem aus. Es gibt aktuell **kein**
Trust-Level-Gate dafür — das ist als [Known Gap](known-gaps.md#wecker-kein-trust-level-schutz-beim-loschen-fremder-wecker)
gelistet und soll langfristig eingeschränkt werden.

In der WebUI dagegen sieht und verwaltet jeder ausschließlich die eigenen Wecker auf
seiner eigenen "Mein Konto"-Seite.
