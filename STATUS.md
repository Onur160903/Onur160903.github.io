# Prüfstand vom 27. Dezember 2026

Der [lokale Start und die Prüfungen](./README.md#lokal-starten-und-prüfen) funktionieren mit Node.js 24.15, Python 3.12 und Chrome. Alle zehn Offline-Tests bestanden. Die Quellvergleiche mit WupperMap, RestoreLab und Pocket Chat Core liefen erfolgreich. Die genauen Git-Stände sind in der [Anleitung](./README.md#aufzeichnungen-gegen-die-quellen-prüfen) festgehalten.

| Versuch | Geprüftes Ergebnis |
| --- | --- |
| Westkotter Straße | Der Einstieg führt zur 3D-Fahrt mit absichtlicher Testlücke. Bei trockener Fahrt stimmen die vier Messpunkte nach dem Schließen wieder mit der Fahrbahn überein. |
| Spurversuch | 21 Startpositionen des Sportwagens mit je 31 Aufnahmen. Die Mitte ergibt 115, +60 cm ergeben 121 und +70 cm ergeben 124 von 124 Treffern. In Chrome wurden 216 Kombinationen und 24 Bildschirmgrößen geprüft. |
| Hipkendahl | 31 Zeitpunkte mit je vier Rädern pro Variante. 67, 124 und 99 Treffer. Beim alten Start fehlen auf der neuen Kurve zunächst beide vorderen Kontakte. |
| RestoreLab | Aktuell 81,050 s, ältere Sicherung 83,420 s, fehlende Straße blockiert den Neustart. |
| Pocket Chat Core | Der zweite Sendeversuch bleibt beim Abbruch gesperrt. Nach der Bestätigung bleibt der neue Entwurf bestehen. |

Im Browser wurden alle neun Schaltflächen bei zwölf Breiten von 320 bis 1440 Pixeln im hellen und dunklen Modus geprüft. Die 216 Auswahlen, Tastatursteuerung, Kartenmarken und Radzeichnung funktionierten ohne horizontalen Seitenüberlauf. Ein absichtlich blockierter Abruf der Fahrdaten ließ die Wiederherstellung weiter bedienbar.

Die Geländekarte ließ sich mit Python 3.12, NumPy 2.4.2 und Pillow 12.1.1 aus dem WupperMap-Datenstand bytegleich nachbauen. Die Abgleiche für die beiden lokalen Schriften, die Radzeichnung, die Messreihen und die Java-Aufzeichnung bestanden.

Die Browser zeigen Aufzeichnungen. WupperMap misst im eigenen Physikversuch, der lokale RestoreLab-Befehl startet den Testdienst neu und das Java-Beispiel prüft Zustandswechsel. Eine Fahrt mit einem Fahrzeug des Zielspiels und eine Prüfung auf einem physischen Handy stehen aus.

Als Nächstes dieselben Radmessungen gegen die Kollisionsfläche einer freigegebenen Spielszene vergleichen und die Szene mit beiden Startpositionen abfahren. Bei geänderten Quelldaten die Aufzeichnungen erneut abgleichen.
