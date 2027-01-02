# Abnahme von Hand: TEST-abstraction

Geprüft wird REQ-abstraction: Das Modell hält Blackboxen mit definierten Schnittstellen vom Systemknoten bis zur implementierten Funktion durch.

## Aufbau

Das Selbstmodell dieses Repos und das Modell eines zweiten Repos, je frisch exportiert, mit den Sichten unter `docs/views/` (Funktionsbaum und Modulbaum).

## Schritte

1. Öffne den Funktionsbaum und gehe vom Systemknoten Ebene für Ebene bis zu einer implementierten Funktion.
2. Wiederhole das im Modulbaum.
3. Frage die Befunde zur Zerlegungsbreite ab (`rules_get_violations`, RD-04 und RD-05).
4. Wähle je Baum drei Funktionen und beschreibe allein aus ihren Schnittstellen, was sie tun.

## Bestanden, wenn

- jede Ebene Blöcke mit benannten Schnittstellen zeigt,
- keine Ebene die Breitenregeln reißt,
- jede gewählte Funktion ohne das Innenleben ihrer Nachbarn verstanden wird,
- all das in beiden Repos gilt.

## Ergebnis

Protokoll mit Datum, Prüfer und Urteil je Punkt als Datei ablegen und über `graph_test_ingest` (`tool: "manuell"`, `evidence`: Pfad des Protokolls) melden.
