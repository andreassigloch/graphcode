package Modell {
  metadata def Kinds { attribute value : ScalarValues::String; }
  metadata def Sync { attribute value : ScalarValues::String; }
  metadata def Attribut {
    attribute schluessel : ScalarValues::String;
    attribute pfad : ScalarValues::String;
    attribute text : ScalarValues::String[0..1];
    attribute zahl : ScalarValues::Real[0..1];
    attribute wahrheit : ScalarValues::Boolean[0..1];
    attribute leer : ScalarValues::String[0..1];
  }
  metadata def Kante { attribute typ : ScalarValues::String; }
  metadata def Typ { attribute value : ScalarValues::String; }
  metadata def Abgeleitet { attribute aus : ScalarValues::String; }
  metadata def Herkunft {
    attribute origin : ScalarValues::String;
    attribute offeneSpezialisierung : ScalarValues::String[0..1];
    attribute variationspunkt : ScalarValues::String[0..1];
    attribute variante : ScalarValues::String[0..1];
  }
  requirement def <'REQ-fach-offen'> 'Fach offen in 2 s' {
    doc /* Das Fach öffnet höchstens 2 s nach gültigem Code. */
    @Kinds { value = "functional"; }
  }
  part def <'SYS-paketstation'> 'Paketstation' {
    doc /* Empfänger holen Pakete ohne Personal ab. */
    @Typ { value = "SYS"; }
  }
  use case def <'UC-abholen'> 'Paket abholen' {
    doc /* Der Empfänger holt sein Paket mit einem Code ab. */
    subject 'SYS-paketstation.subjekt' : 'SYS-paketstation';
    objective {
      requirement 'REQ-fach-offen.ziel' : 'REQ-fach-offen';
    }
  }
}
