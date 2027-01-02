# Abnahme von Hand: TEST-target-state

Geprüft wird REQ-target-state: Funktions- und Modulsicht zeigen ein vernünftiges Blackboxing, aus den Regeln lässt sich die Struktur eines anderen Systems bilden, und dessen Datenströme haben ein Optimum an Verträgen.

## Aufbau

Die beiden in REQ-target-state genannten Vergleichssysteme, je mit eigenem Modell.

## Schritte

1. Strukturiere jedes der beiden Systeme allein über Regeln und Steuerung.
2. Sieh Funktionssicht und Modulsicht an.
3. Prüfe je Modulrand die Verträge: Lässt sich einer streichen oder zusammenlegen, ohne dass eine Aussage verloren geht?

## Bestanden, wenn

- kein Eingriff außerhalb von Regeln und Steuerung nötig war,
- der Auftraggeber Funktions- und Modulsicht abnimmt,
- je Modulrand kein Vertrag ohne Aussageverlust entfallen kann.

## Ergebnis

Protokoll mit Datum, Prüfer und Urteil je Punkt als Datei ablegen und über `graph_test_ingest` (`tool: "manuell"`, `evidence`: Pfad des Protokolls) melden.
