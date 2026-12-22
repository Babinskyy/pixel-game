# Ostatni krąg

Krótka gra pixel art na komputer. Otwórz `index.html` w przeglądarce. Gra działa offline, bez instalowania zależności i bez serwera.

## Zielone Krainy

![Bohater na rynku w Zielonych Krainach między piekarzem i strażniczką](assets/rynek.png)

Podejdź do mieszkańca z wykrzyknikiem i naciśnij **E**. Piekarz Pistores czeka po lewej stronie rynku i potrzebuje pomocy w ochronie chaty. Strażniczka Mira po prawej poprosi o pokonanie demona. Obie misje są dostępne od początku.

W rozmowie kliknij odpowiedź albo wybierz ją strzałkami i zatwierdź Enterem. Przyjęcie zadania przenosi bohatera na miejsce. Po odmowie możesz wrócić do rozmowy w każdej chwili.

Po zakończeniu misji lub z menu pauzy możesz wrócić na rynek. Turkusowy znacznik nad mieszkańcem oznacza ukończone zadanie. Możesz je powtórzyć w kolejnej rozmowie. Gra pamięta postęp do odświeżenia strony.

## Pierwsza noc

Zadanie piekarza możesz też uruchomić przez [skrót do polany](index.html#znaki).

![Ostatni krąg – bohater z latarnią na polanie między pięcioma kamieniami](assets/podglad.png)

Masz **35 sekund** od pierwszego kroku, aby naprawić pięć znaków przed chatą. Podejdź do kamienia i przytrzymaj **E** przez 1,15 sekundy. Po naprawie ostatniego znaku zapada noc.

## Kamienny krąg

Zadanie Miry możesz też uruchomić przez [skrót do areny](index.html#walka).

![Walka z Żarłaczem nocy w ruinach](assets/pojedynek.png)

Podejdź do Żarłacza nocy i przytrzymaj **spację**. Bohater sam zwraca się ku demonowi. Czerwone koło zapowiada uderzenie w ziemię, a strzałki wskazują drogę szarży. Wyjdź z zagrożonego obszaru albo wykonaj unik tuż przed trafieniem. Turkusowy pasek pod sercami pokazuje, kiedy znów możesz użyć uniku.

Po ataku demon na chwilę traci siły. Gdy zobaczysz **Obrażenia x2**, podejdź i kontratakuj. Po utracie połowy zdrowia Żarłacz przyspiesza. Po porażce możesz powtórzyć sam pojedynek.

## Sterowanie

| Klawisze | Działanie |
| --- | --- |
| WASD lub strzałki | Ruch |
| E | Naciśnij obok mieszkańca, żeby porozmawiać. Przytrzymaj przy kamieniu, żeby aktywować znak |
| A / D lub strzałki w lewo i w prawo | Wybór odpowiedzi |
| Enter | Zatwierdzenie odpowiedzi |
| Spacja | Cios runicznym ostrzem. Przytrzymaj, żeby powtarzać ciosy |
| Shift | Unik w kierunku ruchu. Bez kierunku bohater odskoczy w bok przed szarżą lub w tył przed uderzeniem |
| Esc | Zakończenie rozmowy bez przyjęcia zadania, pauza lub wznowienie |
| M | Włącz lub wyłącz dźwięk |

Utrata aktywności okna wstrzymuje rozgrywkę. W menu pauzy podczas misji możesz rozpocząć ją od nowa.

## Pliki projektu

- `src/village.js` zawiera listę mieszkańców, pozycje, treść rozmów, powiązania z zadaniami i logikę rynku. `src/square.js` rysuje mieszkańców, ich portrety i znaczniki.
- `src/quest.js` zawiera reguły, pozycje kamieni, kolizje i czas na wykonanie zadania.
- `src/combat.js` obsługuje ruch na arenie, ataki, uniki i obrażenia. `src/arena.js` rysuje pojedynek i ostrzeżenia.
- `src/sprites.js` i `src/scene.js` rysują postacie, kamienie, światła i animację bariery na płótnie 640 × 360.
- `src/main.js` obsługuje sterowanie, interfejs i pętlę gry.
- `src/sound.js` generuje dźwięki przez Web Audio.
- Tło [Zielonych Krain](assets/zielone-krainy.png) powstało we wbudowanym ImageGen. [Treść polecenia](assets/zielone-krainy.md) opisuje rynek i zabudowę.
- Tło [polany](assets/polana.png) powstało w ImageGen. [Polecenie do generatora](assets/polana.md) opisuje kompozycję.
- Tło [areny](assets/arena.png) powstało we wbudowanym ImageGen. [Treść polecenia](assets/arena.md) opisuje ruiny i układ pola walki.
- Krój Jersey 10 z pakietu `@fontsource/jersey-10` 5.3.1 jest dołączony z [licencją SIL OFL](assets/jersey-LICENSE.txt).

Testy logiki wioski i obu misji uruchomisz poleceniem `node --test` w Node.js 20 lub nowszym.
