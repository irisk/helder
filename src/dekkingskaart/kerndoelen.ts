import type { Kerndoel, Leergebied } from "./types";

/* De kerndoelen digitale geletterdheid uit de SLO-kerndoelenboeken 2025, tweede druk.
   Zelfde onderdelen, andere nummers: VO 21-23, PO 22-24.
   Subdoelen: de "Het gaat hierbij om"-regels, zonder de aanvulling havo-vwo. De korte
   namen zijn van ons, niet van de SLO. PO heeft ze nog niet: de rijen klappen daar niet uit. */

export const KERNDOELEN_VO: Kerndoel[] = [
  { nummer: 21, naam: "Praktische kennis en vaardigheden", lens: "kundig", onderdelen: [
    { code: "21A", titel: "Digitale systemen", subdoelen: [{ code: "21A.1", titel: "Wat systemen en netwerken nodig hebben", volledig: "beschrijven van wat technisch nodig is om digitale systemen te laten werken en in een netwerk te laten samenwerken" }, { code: "21A.2", titel: "Internet en slimme apparaten", volledig: "beschrijven van de werking van internet en de plaats van slimme apparatuur daarin" }, { code: "21A.3", titel: "Software gebruiken en samenwerken", volledig: "gebruiken van geavanceerde mogelijkheden van software voor communicatie, samenwerken en het creëren en bewerken van verschillende typen bestanden" }, { code: "21A.4", titel: "Systemen bij bedrijven, media en overheid", volledig: "herkennen van digitale systemen die in bedrijven, in de wereld van de media en door de overheid gebruikt worden bij het uitvoeren van taken of het oplossen van problemen" }, { code: "21A.5", titel: "Nieuwe technologie bijhouden", volledig: "bijhouden van nieuwe technologische ontwikkelingen, hun mogelijkheden en beperkingen" }] },
    { code: "21B", titel: "Digitale media en informatie", subdoelen: [{ code: "21B.1", titel: "Zoekstrategieën combineren", volledig: "combineren van geschikte zoekhulpmiddelen, zoekopdrachten en zoekstrategieën" }, { code: "21B.2", titel: "Informatie beoordelen", volledig: "beoordelen van aangeboden en gevonden informatie op betrouwbaarheid en bruikbaarheid, rekening houdend met eigenschappen van bronnen, zoekhulpmiddelen en gebruikte media" }, { code: "21B.3", titel: "Reflecteren op het zoeken", volledig: "reflecteren op de geschiktheid van gebruikte zoekstrategieën, zoekhulpmiddelen en zoekopdrachten voor het verkrijgen van het gewenste resultaat" }, { code: "21B.4", titel: "Hoe sociale media werken", volledig: "beschrijven hoe sociale media werken en hoe ze de aandacht van gebruikers trekken, vasthouden en beïnvloeden" }, { code: "21B.5", titel: "Eigen kijk op informatie", volledig: "reflecteren op welke wijze eigen kennis, opvattingen en voorkeuren de interpretatie van digitale informatie beïnvloeden" }] },
    { code: "21C", titel: "Data", subdoelen: [{ code: "21C.1", titel: "Grenzen van een dataset", volledig: "redeneren over hoe een dataset een beperkt beeld geeft van de werkelijkheid" }, { code: "21C.2", titel: "Onderzoek met een dataset", volledig: "uitvoeren van onderzoek met een dataset om een vraag te beantwoorden, een taak uit te voeren of een probleem op te lossen" }, { code: "21C.3", titel: "Data bij bedrijven en overheid", volledig: "beschrijven van het gebruik van data door bedrijven, instellingen en overheden" }, { code: "21C.4", titel: "Datagestuurd werken", volledig: "beschrijven van de toenemende mogelijkheden om datagestuurd te werken" }, { code: "21C.5", titel: "AI en dataverwerking", volledig: "reflecteren hoe AI nieuwe manieren om data te verwerken mogelijk maakt" }] },
    { code: "21D", titel: "Artificiële intelligentie", subdoelen: [{ code: "21D.1", titel: "Rol van data in AI", volledig: "beschrijven van de rol en invloed van de kwaliteit en eigenschappen van data voor de werking en resultaten van AI-systemen" }, { code: "21D.2", titel: "AI-systemen herkennen", volledig: "herkennen van veelvoorkomende AI-systemen en hun toepassingen door bedrijven, instellingen en overheden" }, { code: "21D.3", titel: "Regels en statistiek", volledig: "beschrijven van verschillen tussen op regels gebaseerde digitale systemen en op statistiek gebaseerde AI-systemen" }, { code: "21D.4", titel: "Kritisch werken met AI", volledig: "doelgericht, verantwoord en kritisch interacteren met een AI-systeem" }, { code: "21D.5", titel: "AI trainen", volledig: "experimenteren met het trainen van AI-systemen" }] },
  ]},
  { nummer: 22, naam: "Ontwerpen en maken", lens: "creatief", onderdelen: [
    { code: "22A", titel: "Creëren met digitale technologie", subdoelen: [{ code: "22A.1", titel: "Experimenteren met software", volledig: "experimenteren met ontwikkel- en bewerkingssoftware om gedachten, ideeën of gevoelens uit te drukken" }, { code: "22A.2", titel: "Een product maken en delen", volledig: "ontwikkelen en delen van een digitaal product gericht op het informeren, overtuigen of beïnvloeden" }, { code: "22A.3", titel: "Doel en product afwegen", volledig: "afwegen met behulp van computationele denkstrategieën in hoeverre het doel met een digitaal product bereikt kan worden" }, { code: "22A.4", titel: "Ontwerpen in stappen", volledig: "ontwerpen en realiseren van een product aan de hand van ontwerpeisen in een iteratief proces, inclusief reflectie op product en proces" }, { code: "22A.5", titel: "Auteursrecht en bronnen", volledig: "rekening houden met auteursrechten, licenties en bron- en naamsvermelding bij het creëren van digitale producten" }] },
    { code: "22B", titel: "Programmeren", subdoelen: [{ code: "22B.1", titel: "Taak en doel van een programma", volledig: "beschrijven van de taak en het doel van een computerprogramma" }, { code: "22B.2", titel: "Een algoritme ontwerpen", volledig: "ontwerpen en schematisch weergeven van het algoritme behorende bij een taak" }, { code: "22B.3", titel: "Programmeerconcepten", volledig: "gebruikmaken van programmeerconcepten: events, datastructuren en combinaties van logische operatoren" }, { code: "22B.4", titel: "Testen en bijstellen", volledig: "documenteren, testen en bijstellen van een eigen computerprogramma of een computerprogramma van anderen" }, { code: "22B.5", titel: "Problemen oplossen met code", volledig: "aanpakken van een probleem of taak zodanig, dat programmeren gebruikt kan worden om het op te lossen" }] },
  ]},
  { nummer: 23, naam: "De gedigitaliseerde wereld", lens: "kritisch", onderdelen: [
    { code: "23A", titel: "Veiligheid en privacy", subdoelen: [{ code: "23A.1", titel: "Rechten en plichten rond privacy", volledig: "kennis hebben van rechten en plichten van individuen en instellingen ten aanzien van de bescherming van persoonsgegevens, data en privacy" }, { code: "23A.2", titel: "Veiligheidsrisico's herkennen", volledig: "herkennen van veiligheidsrisico’s bij het gebruik van digitale systemen van bedrijven, instellingen en overheden" }, { code: "23A.3", titel: "Beschermen tegen zwakke plekken", volledig: "beschermen tegen zwakke plekken in gebruikte digitale systemen en netwerken" }, { code: "23A.4", titel: "Hoe anderen omgaan met data", volledig: "herkennen hoe anderen omgaan met privacy en de veiligheid van door hen verzamelde of bewaarde data" }, { code: "23A.5", titel: "Omgaan met ongepast gedrag online", volledig: "adequaat omgaan met ongepaste content, ongepast gedrag en veiligheidsrisico’s in digitale omgevingen" }] },
    { code: "23B", titel: "Digitale technologie, jezelf en de ander", subdoelen: [{ code: "23B.1", titel: "Respectvol online", volledig: "online communiceren en handelen op respectvolle en verantwoorde wijze" }, { code: "23B.2", titel: "Invloed op denken en gedrag", volledig: "evalueren van de invloed van digitale technologie en digitale media op eigen denken, eigen gedrag en de interactie met anderen" }, { code: "23B.3", titel: "Gezondheid", volledig: "rekening houden met eigen fysieke en mentale gezondheid en die van anderen in relatie tot het gebruik van digitale technologie en digitale media" }, { code: "23B.4", titel: "Online identiteit", volledig: "reflecteren op en vormgeven van de eigen online identiteit in relatie met anderen" }, { code: "23B.5", titel: "Studie en beroep", volledig: "verkennen van de eigen interesse in digitale technologie en digitale media in relatie tot studies en beroepen" }] },
    { code: "23C", titel: "Digitale technologie, samenleving en wereld", subdoelen: [{ code: "23C.1", titel: "Maatschappelijke betrokkenheid", volledig: "verkennen van mogelijkheden om digitale technologie en digitale media te benutten bij het vormgeven van maatschappelijke betrokkenheid" }, { code: "23C.2", titel: "Sturen en reguleren", volledig: "verkennen van mogelijkheden om de ontwikkeling van digitale technologie en digitale media te sturen en te reguleren en daarmee menselijke en democratische waarden te beschermen" }, { code: "23C.3", titel: "Kansen en risico's", volledig: "redeneren over kansen en risico’s van het gebruik van digitale technologie in de samenleving vanuit ethisch, sociaal, economisch en ecologisch perspectief" }, { code: "23C.4", titel: "Afhankelijkheid van techbedrijven", volledig: "analyseren hoe samenlevingen afhankelijk zijn van digitale technologie en van grote technologiebedrijven" }, { code: "23C.5", titel: "Ethische dilemma's", volledig: "beschrijven van ethische dilemma’s bij het maken van keuzes voor de toekomst die gerelateerd zijn aan ontwikkelingen van digitale technologie en digitale media" }] },
  ]},
];

export const KERNDOELEN_PO: Kerndoel[] = [
  { nummer: 22, naam: "Praktische kennis en vaardigheden", onderdelen: [
    { code: "22A", titel: "Digitale systemen" },
    { code: "22B", titel: "Digitale media en informatie" },
    { code: "22C", titel: "Data" },
    { code: "22D", titel: "Artificiële intelligentie" },
  ]},
  { nummer: 23, naam: "Ontwerpen en maken", onderdelen: [
    { code: "23A", titel: "Creëren met digitale technologie" },
    { code: "23B", titel: "Programmeren" },
  ]},
  { nummer: 24, naam: "De gedigitaliseerde wereld", onderdelen: [
    { code: "24A", titel: "Veiligheid en privacy" },
    { code: "24B", titel: "Digitale technologie, jezelf en de ander" },
    { code: "24C", titel: "Digitale technologie, samenleving en wereld" },
  ]},
];

const SLO_DG = "SLO-kerndoelenboek 2025, tweede druk";
export const DG_VO: Leergebied = { id: "dg", naam: "Digitale geletterdheid", bron: SLO_DG, kerndoelen: KERNDOELEN_VO };
export const DG_PO: Leergebied = { id: "dg", naam: "Digitale geletterdheid", bron: SLO_DG, kerndoelen: KERNDOELEN_PO };

/* Burgerschap, uit dezelfde kerndoelenboeken (VO derde druk april 2026, PO juli 2026).
   VO 18-20, PO 19-21: de nummers lopen door met digitale geletterdheid, dus de codes
   botsen niet. Nog "definitieve conceptkerndoelen": verplicht per 1 augustus 2027, met
   een overgangsperiode tot augustus 2031. Kerndoelnamen zijn de SLO-domeinen. Subdoelen
   zijn de "Het gaat hierbij om"-regels; de korte namen zijn van ons. 18A is een
   aanbodsdoel: het zegt wat de school doet, niet wat de leerling leert. */

const s = (code: string, titel: string, volledig: string) => ({ code, titel, volledig });

export const BURGERSCHAP_VO: Kerndoel[] = [
  { nummer: 18, naam: "Democratische oefenplaats", onderdelen: [
    { code: "18A", titel: "Sociale en maatschappelijke competenties", subdoelen: [
      s("18A.1", "Basiswaarden en respectvolle omgang", "aanbieden van kennis en vaardigheden ten aanzien van basiswaarden van de democratische rechtsstaat en de diverse samenleving, gericht op respectvolle omgang"),
      s("18A.2", "Sociale en kritische denkvaardigheden", "stimuleren van sociale vaardigheden en kritische denkvaardigheden"),
      s("18A.3", "Respectvol communiceren, ook online", "stimuleren van respectvolle communicatie, offline en online"),
      s("18A.4", "Sociale cohesie en actief burgerschap", "aanbieden van activiteiten die sociale cohesie en actief burgerschap stimuleren"),
    ] },
  ]},
  { nummer: 19, naam: "Samenleven in een democratische rechtsstaat", onderdelen: [
    { code: "19A", titel: "Basiswaarden van de democratische rechtsstaat", subdoelen: [
      s("19A.1", "Vrijheid, gelijkwaardigheid, solidariteit", "beschrijven van de betekenis van basiswaarden van de democratische rechtsstaat: vrijheid, gelijkwaardigheid en solidariteit"),
      s("19A.2", "Grondwet, rechten en verdragen", "inzicht tonen in hoe de Grondwet, kinder- en mensenrechten en internationale verdragen basiswaarden van de democratische rechtsstaat mogelijk maken en beschermen"),
      s("19A.3", "Waarden die botsen", "redeneren over hoe basiswaarden van de democratische rechtsstaat en vrijheden, zoals vastgelegd in de Grondwet, met elkaar op gespannen voet kunnen staan"),
      s("19A.4", "Dialoog en conflicten", "ervaringen opdoen met het voeren van dialogen, omgaan met conflicten, gelijkwaardige behandeling en ethische oordeelsvorming"),
      s("19A.5", "Belang voor jezelf en de samenleving", "reflecteren op het belang van basiswaarden van de democratische rechtsstaat voor de samenleving en het eigen leven"),
    ] },
    { code: "19B", titel: "Diversiteit in de samenleving", subdoelen: [
      s("19B.1", "Aspecten van diversiteit", "beschrijven van aspecten van diversiteit: godsdienst, levensovertuiging, politieke gezindheid, afkomst, geslacht, handicap en seksuele gerichtheid"),
      s("19B.2", "Eigen identiteit", "reflecteren op de eigen identiteit in relatie tot aspecten van diversiteit"),
      s("19B.3", "Stereotypering en discriminatie", "herkennen en benoemen van processen van stereotypering, discriminatie en uitsluiting"),
      s("19B.4", "Gelijkwaardig behandelen", "beargumenteren van het belang dat mensen elkaar gelijkwaardig behandelen"),
      s("19B.5", "Openstaan voor anderen", "reflecteren op ervaringen met openstaan voor perspectieven en ervaringen van anderen, overeenkomsten en verschillen benoemen, oordeel uitstellen, omgaan met mogelijkheden en gedrag van anderen"),
    ] },
  ]},
  { nummer: 20, naam: "Democratische en maatschappelijke betrokkenheid", onderdelen: [
    { code: "20A", titel: "Democratische betrokkenheid", subdoelen: [
      s("20A.1", "Hoe de rechtsstaat werkt", "beschrijven van onderdelen van de democratische rechtsstaat: machtenscheiding, onafhankelijke rechtspraak en hoe de Grondwet individuen en groepen beschermt"),
      s("20A.2", "Inspraak en besluitvorming", "inzicht tonen in processen van inspraak en besluitvorming en welke regels en afspraken daarbij van belang zijn"),
      s("20A.3", "Standpunten en compromissen", "ervaringen opdoen met het uitwisselen van standpunten, compromissen sluiten en omgaan met meerderheids- en minderheidsstandpunten"),
      s("20A.4", "Terugkijken op eigen inspraak", "reflecteren op eigen ervaringen met inspraak en besluitvorming en met het besluitvormingsproces"),
      s("20A.5", "Democratie in je eigen leven", "inzicht tonen in de waarde van democratisch handelen in het eigen leven"),
    ] },
    { code: "20B", titel: "Maatschappelijke betrokkenheid", subdoelen: [
      s("20B.1", "Rollen, rechten en plichten", "beschrijven hoe burgers met taken, rollen, rechten en plichten bijdragen aan de samenleving"),
      s("20B.2", "Initiatieven en bewegingen", "onderzoeken van de rol en de impact van maatschappelijke initiatieven, bewegingen en organisaties en de middelen die zij aanwenden om bij te dragen aan de samenleving of veranderingen in de samenleving teweeg te brengen"),
      s("20B.3", "Actuele en duurzaamheidsvraagstukken", "verkennen van actuele, maatschappelijke en duurzaamheidsvraagstukken"),
      s("20B.4", "Zorgen voor anderen", "ervaringen opdoen met verantwoordelijkheid nemen voor en bijdragen aan het welzijn van anderen"),
      s("20B.5", "Bijdragen vanuit eigen idealen", "reflecteren op mogelijkheden om vanuit eigen idealen of overtuigingen bij te dragen aan de samenleving, nu en in de toekomst"),
    ] },
  ]},
];

// PO zonder subdoelen, net als digitale geletterdheid PO hierboven.
export const BURGERSCHAP_PO: Kerndoel[] = [
  { nummer: 19, naam: "Democratische oefenplaats", onderdelen: [{ code: "19A", titel: "Sociale en maatschappelijke competenties" }] },
  { nummer: 20, naam: "Samenleven in een democratische rechtsstaat", onderdelen: [
    { code: "20A", titel: "Basiswaarden van de democratische rechtsstaat" },
    { code: "20B", titel: "Diversiteit in de samenleving" },
  ]},
  { nummer: 21, naam: "Democratische en maatschappelijke betrokkenheid", onderdelen: [
    { code: "21A", titel: "Democratische betrokkenheid" },
    { code: "21B", titel: "Maatschappelijke betrokkenheid" },
  ]},
];

export const BURGERSCHAP_VO_LG: Leergebied = { id: "burgerschap", naam: "Burgerschap", bron: "SLO-kerndoelenboek VO, derde druk april 2026 (concept)", kerndoelen: BURGERSCHAP_VO };
export const BURGERSCHAP_PO_LG: Leergebied = { id: "burgerschap", naam: "Burgerschap", bron: "SLO-kerndoelenboek PO, juli 2026 (concept)", kerndoelen: BURGERSCHAP_PO };
