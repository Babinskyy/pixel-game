# Ostatni krąg

Krótka gra pixel art na komputer. Otwórz `index.html` w przeglądarce. Gra działa offline, bez instalowania zależności i bez serwera.

## Zielone Krainy

![Widok rynku z fontanną, piekarnią, lecznicą i strażnicą](assets/rynek-wioski.png)

Kamera podąża za bohaterem po wiosce o wymiarach 1672 × 941 pikseli. W centrum rynku stoi fontanna z turkusowym kryształem. Wzdłuż ulic płoną latarnie, z kominów unosi się dym, a mieszkańcy spacerują między budynkami.

Na północy znajdziesz młyn z pomostem, lecznicę i zagrodę. Na zachód od rynku są [piekarnia i targ](assets/targ-podglad.png), na wschód strażnica i kuźnia. Droga na południe prowadzi do gospody i stajni.

Turkusowa strzałka wskazuje drzwi. Podejdź do schodów i naciśnij **E**, żeby wejść. W środku możesz porozmawiać z gospodarzem. Aby wrócić na ulicę, podejdź do schodów na dole ekranu i ponownie naciśnij **E**.

![Rozmowa z Borysem w młynie](assets/mlyn.png)

### Zadania mieszkańców

Podejdź do mieszkańca z wykrzyknikiem i naciśnij **E**. Pistores czeka przy piekarni na zachodzie i potrzebuje pomocy w ochronie chaty. Mira pełni wartę przy strażnicy na wschodzie i poprosi o pokonanie demona. Hertmę znajdziesz przed lecznicą na północ od fontanny. Szuka pomocy w szpitalu. Wszystkie trzy zadania są dostępne od początku.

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

## Nocny dyżur

Podejdź do Hertmy, porozmawiaj z nią i przyjmij zadanie albo otwórz [szpital](index.html#szpital) bezpośrednio. Widzisz stół zabiegowy oczami bohatera. Każdy etap zaczyna się automatycznie po trzech sekundach na przeczytanie wskazówki. Dopiero wtedy rusza zegar zabiegu.

![Widok z pierwszej osoby podczas usztywniania ręki](assets/dyzur.png)

| Etap | Czas | Jak grać |
| --- | --- | --- |
| Złamane przedramię | 16 s | Naciśnij spację, gdy znacznik znajdzie się w zielonym polu. Ułóż szynę, a potem załóż trzy opaski. |
| Kieł demona | 22 s | Przesuwaj znacznik klawiszami A i D lub strzałkami. Trzymaj E w zielonym polu i puść, gdy znacznik je opuści. Po wyjęciu kła przesuwaj wacik i przytrzymaj E nad każdą z trzech plam. |
| Odtrutka | 22 s | Obserwuj rozbłyski fiolek. Powtórz klawiszami 1, 2 i 3 najpierw serię trzech błysków, a potem serię pięciu. |

Trzeci błąd lub upływ czasu przerywa bieżący etap. Wybierz **Powtórz etap**, by spróbować ponownie bez utraty wcześniejszych wyników. Powrót na rynek przed zakończeniem dyżuru oznacza, że przy ponownym przyjęciu zadania zaczniesz od pierwszego etapu.

## Sterowanie

| Klawisze | Działanie |
| --- | --- |
| WASD lub strzałki | Ruch |
| E | Rozmowa, wejście do budynku lub wyjście na ulicę. Przytrzymaj przy kamieniu, żeby aktywować znak |
| A / D lub strzałki w lewo i w prawo | Wybór odpowiedzi |
| Enter | Zatwierdzenie odpowiedzi |
| Spacja | Cios runicznym ostrzem. Przytrzymaj, żeby powtarzać ciosy |
| Shift | Unik w kierunku ruchu. Bez kierunku bohater odskoczy w bok przed szarżą lub w tył przed uderzeniem |
| Esc | Zakończenie rozmowy bez przyjęcia zadania, pauza lub wznowienie |
| M | Włącz lub wyłącz dźwięk |

Utrata aktywności okna wstrzymuje rozgrywkę. W menu pauzy podczas misji możesz rozpocząć ją od nowa.

## Pliki projektu

- `src/village.js` opisuje ulice, wnętrza, kamerę, trasy mieszkańców, rozmowy i powiązania z zadaniami. `src/square.js` rysuje bieżący widok wioski, postacie i znaczniki. `src/village-art.js` zawiera animacje przechodniów, latarni, dymu i fontanny.
- `src/quest.js` zawiera reguły, pozycje kamieni, kolizje i czas na wykonanie zadania.
- `src/combat.js` obsługuje ruch na arenie, ataki, uniki i obrażenia. `src/arena.js` rysuje pojedynek i ostrzeżenia.
- `src/hospital.js` zawiera reguły i czas trzech minigier. `src/infirmary.js` rysuje dłonie, narzędzia i efekty zabiegów.
- `src/sprites.js` i `src/scene.js` rysują postacie, kamienie, światła i animację bariery na płótnie gry.
- `src/main.js` obsługuje sterowanie, interfejs i pętlę gry.
- `src/sound.js` generuje dźwięki przez Web Audio.
- Na zewnątrz kamera obejmuje 720 × 405 jednostek świata. Przy ładowaniu `src/landscape.js` łączy [siedem fragmentów wioski](assets/wioska/) w tło 3344 × 1882 piksele. Każdej jednostce świata odpowiadają 2 × 2 piksele tła. Postacie i efekty mają osobną warstwę. Jeśli któregoś fragmentu nie uda się wczytać, gra używa [pierwotnej mapy](assets/wioska.png).
- Wnętrza mają po 1182 × 665 pikseli. Każdy arkusz zawiera dwa pomieszczenia. Są to [młyn i lecznica](assets/mlyn-lecznica.png), [zagroda i piekarnia](assets/zagroda-piekarnia.png), [strażnica i kuźnia](assets/straznica-kuznia.png) oraz [gospoda i stajnia](assets/gospoda-stajnia.png). [Polecenia do ImageGen](assets/wioska.md) opisują mapę i wnętrza.
- Tło [polany](assets/polana.png) powstało w ImageGen. [Polecenie do generatora](assets/polana.md) opisuje kompozycję.
- Tło [areny](assets/arena.png) powstało we wbudowanym ImageGen. [Treść polecenia](assets/arena.md) opisuje ruiny i układ pola walki.
- Widoki [stołu zabiegowego](assets/szpital.png) i [stanowiska do przygotowania odtrutki](assets/odtrutka.png) powstały we wbudowanym ImageGen. [Treść obu poleceń](assets/szpital.md) opisuje sceny w szpitalu.
- Krój Jersey 10 z pakietu `@fontsource/jersey-10` 5.3.1 jest dołączony z [licencją SIL OFL](assets/jersey-LICENSE.txt).

Testy logiki wioski i trzech misji uruchomisz poleceniem `node --test` w Node.js 20 lub nowszym.
