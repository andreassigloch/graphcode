# Abnahme von Hand: TEST-agent-loop-executes-skill

Geprüft wird REQ-agent-loop-executes-skill: Die Ablaufsteuerung führt eine Skill-Anleitung aus, indem sie die dort genannten Werkzeuge ruft; jede Änderung am Modell geht über graph_mutate.

Messlauf mit laufendem Sprachmodell. Er läuft nicht in der Testsuite.

## Aufbau

Ein Wegwerf-Repo mit eigenem Store, eine Ablaufsteuerung mit angeschlossenem graphcode-Host, ein Skill, der das Modell ändert.

## Schritte

1. Gib der Ablaufsteuerung einen Auftrag, für den der Skill zuständig ist.
2. Lass den Lauf bis zum Ende laufen.
3. Lies das Protokoll der gerufenen Werkzeuge und das Audit des Stores.
4. Wiederhole den Lauf mit jeder Ablaufsteuerung, die abgenommen werden soll (Sprachmodell-Schleife und Code-Schleife).

## Bestanden, wenn

- jede Änderung am Modell im Audit als Zug über graph_mutate steht,
- jedes gerufene Werkzeug in der Anleitung genannt ist,
- der Store keine Änderung ohne Audit-Eintrag enthält.

## Ergebnis

Protokoll mit Datum, Prüfer und Urteil je Punkt als Datei ablegen und über `graph_test_ingest` (`tool: "manuell"`, `evidence`: Pfad des Protokolls) melden.
