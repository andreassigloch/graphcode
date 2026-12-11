# Wallbox-Ladestation

## 1 Ladesteuerung

Die Ladestation begrenzt den Ladestrom auf den vom Fahrzeug gemeldeten Wert.
Bei Verlust der Verbindung zum Fahrzeug schaltet sie den Strom innerhalb von zwei Sekunden ab.

### 1.1 Lastmanagement

Mehrere Ladestationen teilen sich den Netzanschluss. Die Summe der Ladeströme überschreitet
den konfigurierten Grenzwert nicht.

## 2 Sicherheit

Ein Fehlerstromschutzschalter trennt die Station bei Gleichfehlerstrom vom Netz.

## 3 Abnahme

Jede Anforderung wird beim Abnahmetest an der installierten Station geprüft.
