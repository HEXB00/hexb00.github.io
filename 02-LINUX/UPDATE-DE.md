# HEXBOO Linux Server Edition: Update

Das Update ist ein eigenes Paket: `HEXBOO-Linux-Update-<VERSION>.tar.gz`. Es gibt keinen Update-Server und keine automatische Online-Aktualisierung. Sie laden das Paket selbst herunter und spielen es lokal ein.

## Ablauf
```
sha256sum -c SHA256SUMS.txt
tar xzf HEXBOO-Linux-Update-<VERSION>.tar.gz
cd HEXBOO-Linux-Update-<VERSION>
sudo bash update.sh
```
Der Assistent:
1. erkennt die Installation (auch bei eigenen Pfaden und Ports) und liest die installierte Version,
2. zeigt die neue Version und prueft Pruefsummen und Signatur gegen den installierten Schluessel,
3. prueft Kompatibilitaet (Mindestversion, API-Hauptversion) und freien Speicherplatz,
4. zeigt die noetigen Aenderungen und fragt nach aktiven Wiedergaben,
5. legt automatisch eine Sicherung an (Datenbank-Schnappschuss, Einstellungen, verschluesseltes Backup),
6. stoppt den Dienst, tauscht die Programmdateien, fuehrt Datenbank-Migrationen aus, ergaenzt neue Einstellungen mit Standardwerten und behaelt vorhandene,
7. startet den Dienst und prueft Gesundheit, Webplayer, Admin Center und API,
8. vergleicht Tabellenzahlen vor und nach dem Update.

**Bei jedem Fehler** nach dem Stoppen stellt der Assistent Programm, Datenbank und Einstellungen der Vorversion wieder her, startet neu, prueft die Gesundheit und protokolliert das Ergebnis (Rueckgabewert 4). Manuell: `sudo hexboo rollback`.

## Daten bleiben erhalten
Benutzer, Rollen, Anbieter und Zugaenge, Kataloge, Sender, Filme, Serien, Favoriten, Ordner, Verknuepfungen, EPG-Quellen und Zuordnungen, Verlaeufe, Wiedergabegedaechtnis, Netzwerk- und Portwerte, Zertifikate und Leistungsprofile bleiben unveraendert. Eine vorhandene Datenbank wird nie durch eine leere ersetzt.

## Mehrere Versionen auf einmal
Updates duerfen Versionen ueberspringen, solange die Mindestversion des Pakets erreicht ist. Andernfalls nennt der Assistent die Zwischenversion.

## Im Admin Center
Unter *Einstellungen & Wartung > Updates & Rollback* sehen Sie Versionen, letztes Update und letzte Sicherung. Dort koennen Sie ein lokal heruntergeladenes Paket hochladen. Es wird kryptografisch geprueft und erst nach Ihrer ausdruecklichen Bestaetigung ueber den eingeschraenkten Wartungsdienst installiert. Es erfolgt keine Online-Abfrage.

## Wiederholbar
Ein Update kann nach einem Abbruch erneut gestartet werden. `sudo hexboo repair` stellt Konto, Verzeichnisse, Dienste und Zeitplaene wieder her; fehlen oder aendern sich Programmdateien (`hexboo doctor` meldet das ueber Pruefsummen), stellt `sudo hexboo repair --from <Installer-Ordner oder Updatepaket>` sie wieder her.

Schlaegt ein Update fehl, kehrt der Assistent automatisch zur alten Version zurueck (Rueckgabewert 4), entfernt das nicht benutzte neue Programmverzeichnis und laesst Daten, Einstellungen und Ports unveraendert.
