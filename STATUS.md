# Prüfstand vom 27. Dezember 2026

Der [lokale Start und die Prüfungen](./README.md#lokal-starten-und-prüfen) funktionieren mit Node.js 24.15, Python 3.12 und Chrome. Alle sieben Offline-Tests bestanden. Die Quellvergleiche mit WupperMap, RestoreLab und Pocket Chat Core liefen erfolgreich. Die genauen Git-Stände sind in der [Anleitung](./README.md#aufzeichnungen-gegen-die-quellen-prüfen) festgehalten.

| Versuch | Geprüftes Ergebnis |
| --- | --- |
| Hipkendahl | 31 Zeitpunkte mit je vier Rädern pro Variante. 67, 124 und 99 Treffer. Beim alten Start fehlen auf der neuen Kurve zunächst beide vorderen Kontakte. |
| RestoreLab | Aktuell 81,050 s, ältere Sicherung 83,420 s, fehlende Straße blockiert den Neustart. |
| Pocket Chat Core | Der zweite Sendeversuch bleibt beim Abbruch gesperrt. Nach der Bestätigung bleibt der neue Entwurf bestehen. |

Chrome hat alle neun Schaltflächen bei zehn Breiten von 320 bis 1440 Pixeln im hellen und dunklen Modus geprüft. Die 180 Auswahlen, die Tastatursteuerung des Zeitreglers und die Zeichnung funktionierten ohne horizontalen Seitenüberlauf. Ein absichtlich blockierter Abruf der Fahrdaten ließ die Wiederherstellung weiter bedienbar. Edge hat die erste Ansicht in beiden Farben auf zwei Breiten geprüft.

Die Browser zeigen Aufzeichnungen. WupperMap misst im eigenen Physikversuch, der lokale RestoreLab-Befehl startet den Testdienst neu und das Java-Beispiel prüft Zustandswechsel. Eine Fahrt mit einem Fahrzeug des Zielspiels und eine Prüfung auf einem physischen Handy stehen aus.

Als Nächstes dieselben Radmessungen gegen die Kollisionsfläche einer freigegebenen Spielszene vergleichen und die Szene mit beiden Startpositionen abfahren. Bei geänderten Quelldaten die Aufzeichnungen erneut abgleichen.
