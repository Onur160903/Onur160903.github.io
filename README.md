# Onur · Projekte aus der IT-Systemintegration

[Portfolio öffnen](https://onur160903.github.io/) · [GitHub-Profil](https://github.com/Onur160903) · [Prüfstand](./STATUS.md)

### Drei Versuche im Browser

1. **[WupperMap](https://onur160903.github.io/WupperMap/physik.html?way=35111852)** zeigt die Kurve Hipkendahl. Bewege den Regler von 0 bis 250 ms. Die Punkte am Wagen zeigen, welche Räder die Fahrbahn treffen. Wechsle von **Vorher** auf **Nachher** und anschließend auf **Gleicher Start**. Die überarbeitete Kurve liefert 124 von 124 Treffern auf ihrer eigenen Fahrlinie. Mit dem alten Start bleiben es 99. Die 1,61 m Unterschied zwischen den Startpunkten sind beim Vergleich wichtig. Die [Gebietsprüfung](https://onur160903.github.io/WupperMap/gebiet.html?way=35111852&n=100) findet weitere Stellen für Testfahrten.
2. **[RestoreLab](https://onur160903.github.io/RestoreLab/?lang=de#service)** vergleicht drei Sicherungen eines lokalen Testdienstes. Bei **Älter** stimmen alle fünf Dateien mit dem Archiv überein, aber die jüngste Bestzeit fehlt. Unter **Lückenhaft** verhindert eine fehlende Straße den Neustart.
3. **[Pocket Chat Core](https://github.com/Onur160903/pocket-chat-core#run-locally)** zeigt, warum nach dem Verbindungsabbruch ein erneutes Senden blockiert wird. Die verspätete Bestätigung lässt den neuen Entwurf stehen.

Die Seite spielt Messungen und Zustandswechsel aus den drei Projekten ab. Die Daten kommen aus dem Repository. Die Seite verbindet sich mit keinem privaten Dienst. Zwei eigenständige Python-Werkzeuge zum lokalen Ausprobieren sind [LoopWatch](https://github.com/Onur160903/LoopWatch#schnellstart) und [NetCheck](https://github.com/Onur160903/NetCheck#schnellstart).

### Lokal starten und prüfen

Im Projektordner mit Python 3 und Node.js 22 oder neuer ausführen. Für die Webseite genügt der HTTP-Server.

```sh
node --check site.mjs
node --test portfolio.test.mjs
python -m http.server 8080 --bind 127.0.0.1
```

[Lokale Seite öffnen](http://127.0.0.1:8080/). Mit Strg+C beenden. Die Tests laufen offline.

### Aufzeichnungen gegen die Quellen prüfen

Diese optionalen Schritte sind für ein frisches Arbeitsverzeichnis vorgesehen. Die drei Projekte liegen als separate Ordner neben diesem Repository. Der Vergleich prüft auch die Quelldateien der Zeichnung und die Schrift. Für das letzte Beispiel ist ein JDK ab 17 erforderlich.

```sh
git clone https://github.com/Onur160903/WupperMap.git ../WupperMap
git -C ../WupperMap checkout --detach 182079cd38dde9a62d3f904c1816c0e59f72325d
git clone https://github.com/Onur160903/RestoreLab.git ../RestoreLab
git -C ../RestoreLab checkout --detach 5877830efefd9c3a2be6b71fb04d0ddb26c1f61c
node examples/collect.mjs --check

git clone https://github.com/Onur160903/pocket-chat-core.git ../pocket-chat-core
git -C ../pocket-chat-core checkout --detach ad61985bab65724081c9d13f13ed47fab93db37d
javac -encoding UTF-8 -d ../pocket-chat-core/build ../pocket-chat-core/src/pocketchat/ConversationState.java
java -cp ../pocket-chat-core/build examples/PocketTrace.java --check
```

Um die Aufzeichnungen bewusst neu zu erstellen, verwende `node examples/collect.mjs` und `java -cp ../pocket-chat-core/build examples/PocketTrace.java --write`. Anschließend die Änderungen mit `git diff` und den Tests prüfen.

### Quellen

- Die abgeleiteten Straßendaten in [hipkendahl.json](./hipkendahl.json) stehen unter [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Geometrie © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright). Geländehöhen von Geobasis NRW aus DGM1 unter [Datenlizenz Deutschland – Zero 2.0](https://www.govdata.de/dl-de/zero-2-0). [Ausgangsdaten und Verfahren](https://github.com/Onur160903/WupperMap#sources-and-rights).
- Die Radansicht stammt aus WupperMap. Die Ergebnisse beziehen sich auf die [Cannon-Testszene](https://github.com/Onur160903/WupperMap/blob/main/PHYSIK.md).
- [Manrope](./OFL-Manrope.txt) unter SIL Open Font License 1.1. Die Beispiele für Rennzeiten und Nachrichten verwenden erfundene Inhalte.
