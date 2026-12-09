import type { Kerndoel, Leergebied } from "./types";

const s = (code: string, titel: string, volledig: string) => ({ code, titel, volledig });

/* De kerndoelen digitale geletterdheid uit de SLO-kerndoelenboeken 2025, tweede druk.
   Zelfde onderdelen, andere nummers: VO 21-23, PO 22-24.
   Subdoelen: de "Het gaat hierbij om"-regels, zonder de aanvulling havo-vwo. De korte
   namen zijn van ons, niet van de SLO. PO sinds 8 dec ook, uit het PO-boek (pagina 54-57). */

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
    { code: "22A", titel: "Digitale systemen", subdoelen: [
      s("22A.1", "Onderdelen en werking", "beschrijven van de onderdelen en de werking van digitale systemen in termen van invoer-verwerking-uitvoer"),
      s("22A.2", "Software gebruiken", "gebruiken van de basale mogelijkheden van software voor communicatie, samenwerken, tekenen, rekenen, tekstverwerken, presenteren en beeld-, geluid- en videobewerken"),
      s("22A.3", "Bestanden beheren", "beheren van bestanden in digitale omgevingen: gestructureerd ordenen, opslaan en opvragen"),
      s("22A.4", "Systemen om je heen herkennen", "herkennen van digitale systemen in de eigen omgeving"),
      s("22A.5", "Onderhouden en problemen oplossen", "onderhouden en aanpassen van digitale systemen en het oplossen van problemen daarmee"),
    ] },
    { code: "22B", titel: "Digitale media en informatie", subdoelen: [
      s("22B.1", "Media en bronnen in kaart", "in kaart brengen van diverse media en bronnen, hun betrouwbaarheid en bruikbaarheid"),
      s("22B.2", "Zoekstrategie", "hanteren van een geschikte zoekstrategie, zoekhulpmiddel en zoekopdracht"),
      s("22B.3", "Informatie beoordelen", "beoordelen van aangeboden en gevonden informatie op betrouwbaarheid en bruikbaarheid"),
      s("22B.4", "Hoe media aandacht trekken", "beschrijven hoe makers van digitale media de aandacht van gebruikers trekken, vasthouden en beïnvloeden met kleurende en sturende technieken"),
      s("22B.5", "Wat zoekresultaten bepaalt", "benoemen van factoren die het aanbod en de zichtbaarheid van zoekresultaten beïnvloeden"),
    ] },
    { code: "22C", titel: "Data", subdoelen: [
      s("22C.1", "Van data naar informatie", "beschrijven hoe uit data informatie gehaald wordt door doelgericht verzamelen, structuren en verwerken van data"),
      s("22C.2", "Kwaliteit van een dataset", "begrip tonen hoe de resultaten van dataverwerking afhankelijk zijn van de herkomst, juistheid en volledigheid van de gebruikte dataset"),
      s("22C.3", "Vraag beantwoorden met data", "beantwoorden van een vraag met behulp van een dataset"),
      s("22C.4", "Data om je heen", "beschrijven van het gebruik van data in de eigen omgeving"),
      s("22C.5", "Je eigen datasporen", "reflecteren op het feit dat de gebruiker van digitale technologie bewust en onbewust data achterlaat en dat die door anderen gebruikt kunnen worden"),
    ] },
    { code: "22D", titel: "Artificiële intelligentie", subdoelen: [
      s("22D.1", "Onderdelen van een AI-systeem", "beschrijven van elementen van een AI-systeem"),
      s("22D.2", "AI en menselijk gedrag", "beschrijven hoe het gedrag van AI-systemen lijkt op menselijk gedrag"),
      s("22D.3", "AI om je heen herkennen", "herkennen van veelvoorkomende AI-systemen en hun toepassingen in de eigen omgeving"),
      s("22D.4", "Verantwoord werken met AI", "verantwoord interacteren met een AI-systeem"),
    ] },
  ]},
  { nummer: 23, naam: "Ontwerpen en maken", onderdelen: [
    { code: "23A", titel: "Creëren met digitale technologie", subdoelen: [
      s("23A.1", "Experimenteren om je uit te drukken", "experimenteren met digitale middelen om gedachten, ideeën of gevoelens uit te drukken"),
      s("23A.2", "Een boodschap overbrengen", "delen van informatie en overbrengen van een boodschap"),
      s("23A.3", "Computationeel denken bij ontwerpen", "gebruiken van computationele denkstrategieën bij het ontwerpen van een digitaal product"),
      s("23A.4", "Ontwerpen in stappen", "ontwerpen van een digitaal product aan de hand van ontwerpeisen in een iteratief proces"),
      s("23A.5", "Auteursrecht en bronnen", "rekening houden met auteursrechten, licenties en bron- en naamsvermelding bij het creëren van digitale producten"),
    ] },
    { code: "23B", titel: "Programmeren", subdoelen: [
      s("23B.1", "Experimenteren met code", "experimenteren met code"),
      s("23B.2", "Taak en doel van een programma", "beschrijven van de taak en het doel van een computerprogramma"),
      s("23B.3", "Een algoritme ontwerpen", "ontwerpen en schematisch weergeven van het algoritme behorende bij een taak"),
      s("23B.4", "Programmeerconcepten", "gebruikmaken van programmeerconcepten: invoer en uitvoer, variabelen, operatoren, herhaling en controlestructuren"),
      s("23B.5", "Testen en bijstellen", "testen en bijstellen van een eigen computerprogramma of een computerprogramma van anderen"),
    ] },
  ]},
  { nummer: 24, naam: "De gedigitaliseerde wereld", onderdelen: [
    { code: "24A", titel: "Veiligheid en privacy", subdoelen: [
      s("24A.1", "Veiligheidsrisico's herkennen", "herkennen van veiligheidsrisico’s bij het gebruik van digitale systemen en data"),
      s("24A.2", "Veilig gebruiken", "veilig gebruiken van digitale systemen, data en informatie"),
      s("24A.3", "Technische maatregelen", "nemen van passende technische maatregelen om digitale systemen, data en informatie te beschermen"),
      s("24A.4", "Wat deel je, van jezelf en anderen", "wegen van dilemma’s bij het delen van zowel eigen persoonsgegevens, data, informatie en digitale content als die van anderen"),
      s("24A.5", "Omgaan met ongepast gedrag online", "adequaat omgaan met ongepaste content, ongepast gedrag en veiligheidsrisico’s in digitale omgevingen"),
    ] },
    { code: "24B", titel: "Digitale technologie, jezelf en de ander", subdoelen: [
      s("24B.1", "Respectvol online", "online communiceren en handelen op respectvolle en verantwoorde wijze"),
      s("24B.2", "Invloed op denken en gedrag", "reflecteren op de invloed van digitale technologie en digitale media op eigen denken, eigen gedrag en de interactie met anderen"),
      s("24B.3", "Gezondheid", "rekening houden met eigen fysieke en mentale gezondheid in relatie tot het gebruik van digitale technologie en digitale media"),
      s("24B.4", "Online identiteit", "reflecteren op de eigen online identiteit en hoe die tot stand komt"),
      s("24B.5", "Eigen interesse", "verkennen van de eigen interesse in de ontwikkeling van digitale technologie en digitale media"),
    ] },
    { code: "24C", titel: "Digitale technologie, samenleving en wereld", subdoelen: [
      s("24C.1", "Mens en technologie", "verkennen van de invloed van de mens op de ontwikkeling van digitale technologie en digitale media en andersom"),
      s("24C.2", "Welzijn en inclusie", "verkennen hoe digitale technologie en digitale media sociaal welzijn en sociale inclusie beïnvloeden"),
      s("24C.3", "Kansen en risico's dichtbij", "redeneren over de kansen en risico’s van het gebruik van digitale technologie in de nabije omgeving"),
      s("24C.4", "Effect op de ecologie", "verkennen wat effecten zijn van digitale technologie op de ecologie"),
    ] },
  ]},
];

const SLO_DG = "SLO-kerndoelenboek 2025, tweede druk";
/* De volledige zinnen van de SLO per kerndoel en onderdeel, voor de hover op de kaart (Iris, 9 dec).
   Letterlijk uit de kerndoelenboeken 2025, tweede druk (VO p. 56-58 en burgerschap, PO idem).
   Per boek apart: dezelfde code betekent in VO en PO iets anders. */
type Zinnen = Record<string, string>;
const ZIN_DG_VO: Zinnen = {
  "21": "De leerling zet digitale technologie en digitale media in.",
  "21A": "De leerling zet digitale systemen functioneel in.",
  "21B": "De leerling navigeert doelgericht in het digitale media- en informatielandschap voor het verwerven en verwerken van informatie.",
  "21C": "De leerling verkent het gebruik van data en dataverwerking.",
  "21D": "De leerling verkent mogelijkheden en beperkingen van AI.",
  "22": "De leerling creëert digitale producten.",
  "22A": "De leerling gebruikt passende werkwijzen bij het creëren en gebruiken van verschillende typen digitale producten.",
  "22B": "De leerling programmeert een computerprogramma met behulp van computationele denkstrategieën.",
  "23": "De leerling participeert in de gedigitaliseerde wereld.",
  "23A": "De leerling gaat veilig om met digitale systemen, data en de privacy van zichzelf en anderen.",
  "23B": "De leerling maakt weloverwogen keuzes bij het gebruik van digitale technologie en digitale media.",
  "23C": "De leerling analyseert hoe digitale technologie, digitale media en de samenleving elkaar wederzijds beïnvloeden.",
};
const ZIN_DG_PO: Zinnen = {
  "22": "De leerling zet digitale technologie en digitale media in.",
  "22A": "De leerling zet digitale systemen functioneel in.",
  "22B": "De leerling navigeert doelgericht in het digitale media- en informatielandschap voor het verwerven en verwerken van informatie.",
  "22C": "De leerling verkent het gebruik van data en dataverwerking.",
  "22D": "De leerling verkent AI.",
  "23": "De leerling creëert digitale producten.",
  "23A": "De leerling gebruikt passende werkwijzen bij het creëren en gebruiken van verschillende typen digitale producten.",
  "23B": "De leerling programmeert een computerprogramma met behulp van computationele denkstrategieën.",
  "24": "De leerling participeert in de gedigitaliseerde wereld.",
  "24A": "De leerling gaat veilig om met digitale systemen, data en de privacy van zichzelf en anderen.",
  "24B": "De leerling maakt weloverwogen keuzes in het gebruik van digitale technologie en digitale media.",
  "24C": "De leerling verkent hoe digitale technologie, digitale media en de samenleving elkaar wederzijds beïnvloeden.",
};
const ZIN_BURGERSCHAP_VO: Zinnen = {
  "18": "De school geeft vorm aan de democratische oefenplaats.",
  "18A": "De school stimuleert sociale en maatschappelijke competenties van leerlingen.",
  "19": "De leerling leert over samenleven in een democratische rechtsstaat.",
  "19A": "De leerling toont inzicht in het belang van basiswaarden van de democratische rechtsstaat.",
  "19B": "De leerling verkent en reflecteert op hoe die kan omgaan met diversiteit in de samenleving.",
  "20": "De leerling doet ervaringen op met democratische en maatschappelijke betrokkenheid.",
  "20A": "De leerling verkent en reflecteert op mogelijkheden om democratisch te handelen.",
  "20B": "De leerling verkent en reflecteert op mogelijkheden om bij te dragen aan de samenleving.",
};
const ZIN_BURGERSCHAP_PO: Zinnen = {
  "19": "De school geeft vorm aan de democratische oefenplaats.",
  "19A": "De school stimuleert sociale en maatschappelijke competenties van leerlingen.",
  "20": "De leerling leert over samenleven in een democratische rechtsstaat.",
  "20A": "De leerling redeneert over het belang van basiswaarden van de democratische rechtsstaat.",
  "20B": "De leerling verkent hoe die kan omgaan met diversiteit in de samenleving.",
  "21": "De leerling doet ervaringen op met democratische en maatschappelijke betrokkenheid.",
  "21A": "De leerling verkent mogelijkheden om democratisch te handelen.",
  "21B": "De leerling verkent mogelijkheden om bij te dragen aan de samenleving.",
};
const metZinnen = (kd: Kerndoel[], z: Zinnen): Kerndoel[] => kd.map((k) => ({
  ...k, volledig: z[String(k.nummer)], onderdelen: k.onderdelen.map((o) => ({ ...o, volledig: z[o.code] })),
}));

export const DG_VO: Leergebied = { id: "dg", naam: "Digitale geletterdheid", bron: SLO_DG, kerndoelen: metZinnen(KERNDOELEN_VO, ZIN_DG_VO) };
export const DG_PO: Leergebied = { id: "dg", naam: "Digitale geletterdheid", bron: SLO_DG, kerndoelen: metZinnen(KERNDOELEN_PO, ZIN_DG_PO) };

/* Burgerschap, uit dezelfde kerndoelenboeken (VO derde druk april 2026, PO juli 2026).
   VO 18-20, PO 19-21: de nummers lopen door met digitale geletterdheid, dus de codes
   botsen niet. Nog "definitieve conceptkerndoelen": verplicht per 1 augustus 2027, met
   een overgangsperiode tot augustus 2031. Kerndoelnamen zijn de SLO-domeinen. Subdoelen
   zijn de "Het gaat hierbij om"-regels; de korte namen zijn van ons. 18A is een
   aanbodsdoel: het zegt wat de school doet, niet wat de leerling leert. */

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

// PO: tekst uit het kerndoelenboek PO 2025, tweede druk. Die is voor VO-burgerschap woord voor woord
// gelijk aan de derde druk van 2026; voor PO is dat aangenomen, niet nagekeken.
export const BURGERSCHAP_PO: Kerndoel[] = [
  { nummer: 19, naam: "Democratische oefenplaats", onderdelen: [
    { code: "19A", titel: "Sociale en maatschappelijke competenties", subdoelen: [
      s("19A.1", "Basiswaarden en respectvolle omgang", "aanbieden van kennis en vaardigheden ten aanzien van basiswaarden van de democratische rechtsstaat en de diverse samenleving, gericht op respectvolle omgang"),
      s("19A.2", "Sociaal en kritisch denken", "stimuleren van sociale vaardigheden en kritische denkvaardigheden"),
      s("19A.3", "Respectvol communiceren", "stimuleren van respectvolle communicatie, offline en online"),
      s("19A.4", "Sociale cohesie en actief burgerschap", "aanbieden van activiteiten die sociale cohesie en actief burgerschap stimuleren"),
    ] },
  ]},
  { nummer: 20, naam: "Samenleven in een democratische rechtsstaat", onderdelen: [
    { code: "20A", titel: "Basiswaarden van de democratische rechtsstaat", subdoelen: [
      s("20A.1", "Vrijheid, gelijkwaardigheid, solidariteit", "beschrijven van de betekenis van basiswaarden van de democratische rechtsstaat: vrijheid, gelijkwaardigheid en solidariteit"),
      s("20A.2", "Grondwet, kinder- en mensenrechten", "beschrijven hoe de Grondwet, kinder- en mensenrechten basiswaarden van de democratische rechtsstaat mogelijk maken"),
      s("20A.3", "Spanning tussen basiswaarden", "redeneren over hoe vrijheid, gelijkwaardigheid en solidariteit met elkaar op gespannen voet kunnen staan"),
      s("20A.4", "Dialoog en conflicten", "ervaringen opdoen met het voeren van dialogen, omgaan met conflicten en gelijkwaardige behandeling"),
      s("20A.5", "Basiswaarden in je eigen leven", "herkennen en benoemen hoe basiswaarden van de democratische rechtsstaat een rol spelen in de samenleving en het eigen leven"),
    ] },
    { code: "20B", titel: "Diversiteit in de samenleving", subdoelen: [
      s("20B.1", "Aspecten van diversiteit", "beschrijven van aspecten van diversiteit: godsdienst, levensovertuiging, politieke gezindheid, afkomst, geslacht, handicap en seksuele gerichtheid"),
      s("20B.2", "Eigen identiteit", "verkennen van de eigen identiteit ten aanzien van aspecten van diversiteit"),
      s("20B.3", "Stereotypering en discriminatie", "herkennen en benoemen van stereotypering, discriminatie en uitsluiting"),
      s("20B.4", "Gelijkwaardig behandelen", "benoemen van het belang dat mensen elkaar gelijkwaardig behandelen"),
      s("20B.5", "Andere perspectieven", "ervaringen opdoen met het omgaan met verschillende perspectieven en ervaringen van anderen, overeenkomsten en verschillen, oordeel uitstellen, omgaan met mogelijkheden en gedrag van anderen"),
    ] },
  ]},
  { nummer: 21, naam: "Democratische en maatschappelijke betrokkenheid", onderdelen: [
    { code: "21A", titel: "Democratische betrokkenheid", subdoelen: [
      s("21A.1", "Inspraak en verkiezingen", "beschrijven hoe je door middel van inspraak, verkiezingen en vertegenwoordiging invloed kunt uitoefenen"),
      s("21A.2", "Meedoen aan besluiten", "ervaringen opdoen met inspraak en besluitvorming"),
      s("21A.3", "Standpunten en compromissen", "ervaringen opdoen met het uitdrukken van eigen standpunten, luisteren naar argumenten van anderen, compromissen sluiten en omgaan met de uitkomsten van besluitvormingsprocessen"),
      s("21A.4", "Eigen bijdrage", "benoemen welke bijdrage de leerling zelf levert aan democratisch handelen"),
    ] },
    { code: "21B", titel: "Maatschappelijke betrokkenheid", subdoelen: [
      s("21B.1", "Taken, rollen, rechten en plichten", "benoemen van taken, rollen, rechten en plichten van jezelf en anderen in de samenleving"),
      s("21B.2", "Maatschappelijke initiatieven", "onderzoeken van maatschappelijke initiatieven, bewegingen en organisaties en de middelen die zij aanwenden om bij te dragen aan de samenleving of veranderingen in de samenleving teweeg te brengen"),
      s("21B.3", "Actuele vraagstukken", "verkennen van actuele, maatschappelijke en duurzaamheidsvraagstukken"),
      s("21B.4", "Zorgen voor anderen", "ervaringen opdoen met verantwoordelijkheid nemen voor en bijdragen aan het welzijn van anderen"),
      s("21B.5", "Bijdragen vanuit eigen idealen", "verkennen van mogelijkheden om vanuit eigen idealen bij te dragen aan de samenleving, nu en in de toekomst"),
    ] },
  ]},
];

/* Codes moeten per sector uniek zijn over alle leergebieden: titelVan en de kaart zoeken op code.
   Dat klopt nu doordat de SLO doornummert, maar niets dwong het af. In de dev-server breekt een
   dubbele code meteen de pagina; in productie draait deze controle niet (9 dec). */
export function dubbeleCodes(leergebieden: Leergebied[]): string[] {
  const codes = leergebieden.flatMap((l) => l.kerndoelen.flatMap((k) => k.onderdelen.flatMap((o) => [o.code, ...(o.subdoelen ?? []).map((s) => s.code)])));
  return [...new Set(codes.filter((c, i) => codes.indexOf(c) !== i))];
}

export const BURGERSCHAP_VO_LG: Leergebied = { id: "burgerschap", naam: "Burgerschap", bron: "SLO-kerndoelenboek VO, derde druk april 2026 (concept)", kerndoelen: metZinnen(BURGERSCHAP_VO, ZIN_BURGERSCHAP_VO) };
export const BURGERSCHAP_PO_LG: Leergebied = { id: "burgerschap", naam: "Burgerschap", bron: "SLO-kerndoelenboek PO, juli 2026 (concept)", kerndoelen: metZinnen(BURGERSCHAP_PO, ZIN_BURGERSCHAP_PO) };

if (import.meta.env.DEV) {
  for (const [sector, lg] of [["vo", [DG_VO, BURGERSCHAP_VO_LG]], ["po", [DG_PO, BURGERSCHAP_PO_LG]]] as const) {
    const dubbel = dubbeleCodes([...lg]);
    if (dubbel.length) throw new Error(`Dubbele kerndoelcodes in ${sector}: ${dubbel.join(", ")}`);
  }
}
