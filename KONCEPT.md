# Kotten och minnesraden (kottenminnet)

## Mål (en sak)
Träna att hålla en följd av saker i minnet och återge dem i samma ordning – antal och ordning,
inte bokstäver.

## Målgrupp
Förskoleklass och åk 1–3. Spelas med fingrarna på iPad, även på mobil och dator.

## Kärnmekanik (touch först)
Kotten lägger ut en rad: sakerna visas en i taget med ett litet klick, sedan försvinner de.
Lådan under raden har samma saker i blandad ordning (nivå 3 också två lockbeten). Barnet trycker
en bricka → den flyttar in i nästa tomma ruta. Tryck på en fylld ruta → brickan går tillbaka.
När raden är full jämförs den med den visade raden.

## Nivåer
1. Tre saker, 620 ms mellan varje, 1,0 s kvar på skärmen.
2. Fyra saker, 520 ms, 0,8 s kvar.
3. Fem saker, 430 ms, 0,6 s kvar, och två lockbeten i lådan som inte hör till raden.

## 5-minuterssession
15 rundor (5 + 5 + 5), 15 stjärnor. En stjärna bara när raden blir rätt på första försöket.
Fel kostar ingenting: Kotten säger ”Nästan. Titta igen.”, raden visas igen och barnet får nytt
försök med samma runda. Efter två fel pulserar rätt bricka.

## Belöning barnet kan berätta om
”Jag kom ihåg fem saker i rätt ordning.” Stjärnorna syns i HUD och på slutrutan (★ 15/15).

## Vad barnet lär
Ordningsaspekten av antal: att hålla en följd av 3–5 element och återge den i samma ordning,
samt att skilja på vilka saker som fanns och i vilken ordning de kom.

## Lgr22
- MA.1-3.1.1 ”Naturliga tal och deras egenskaper samt hur talen delas upp och används för att
  ange antal och ordning.” (ordningen; antalet styr svårigheten)

## Varför det funkar på iPad
Allt ritas i kod på en enda canvas, inga filer att ladda, inga ord att läsa i spelbilden.
Brickorna är 117–150 px. Ringen pulserar där nästa sak ska ligga, och i första rundan pulsar rätt
bricka om barnet tvekar – regeln kommer som rörelse och ljud, inte som text.

## Testplan (mätbara krav)
1. Spelbart med bara fingrar: hela rundan 15/15 med `Input.dispatchTouchEvent` på driftsatt URL.
2. Allt ryms: `scrollHeight - innerHeight == 0` och `scrollWidth - innerWidth == 0` i 1024×768,
   768×1024, 390×844 och 1440×900 efter att startskärmen stängts.
3. Ingen text i spelbilden; varje mening som sägs har en mp3-fil (nst), `grep speechSynthesis` = 0.
4. Fel väg: första felet ger ny chans utan stjärnförlust, andra felet pulsar rätt bricka.
5. Ingen inloggning, ingen reklam, inga länkar ut, inga uppgifter om barn.
6. Kottens hörn (80×80 px uppe till vänster) tomt i start, spel och slutruta.
7. `node verify.cjs` 0 fel: varje rad har bara olika saker (entydig lösning), lådan innehåller
   radens saker, bara nivå 3 har lockbeten, alla meningar har fil, Lgr22-citatet ordagrant.

## Validering
Konceptet är backloggens post 4, mekanik 6 (Minnesraden) – en mekanik per app, samma Kotten-figur
och samma färger som resten av familjen. Ingen ny mekanik uppfunnen.
