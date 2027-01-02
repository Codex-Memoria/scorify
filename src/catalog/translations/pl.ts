import type { GuideTranslations } from './types';

const pl: GuideTranslations = {
  '10000': {
    name: '10 000',
    summary:
      'Gra w kości na szczęście: odkładaj punktujące kości i rzucaj resztą, ryzykując utratę wszystkiego. Gdy ktoś osiągnie 10 000, pozostali kończą rundę.',
    scoringHelp:
      'Każda 1 jest warta 100, każda 5 – 50. Trzy jednakowe kości są warte 100 × ich wartość (trzy jedynki: 1000). Rzut bez żadnej punktującej kości oznacza utratę punktów z tej tury.',
    variants: 'Przy wielu stołach dodaje się układy (strit, trzy pary) lub wymaga minimum do otwarcia.',
  },
  '2-pommes-3-pains': {
    name: '2 Pommes 3 Pains',
    summary: 'Podaj sumę jabłek, a potem bochenków widocznych na trzech stosach. Gra kończy się, gdy skończy się talia.',
    scoringHelp: 'Pomyłka oznacza zabranie kart ze środka. Na koniec liczy się 1 punkt za każdą zabraną kartę: wygrywa ten, kto ma najmniej kart.',
  },
  '6-qui-prend': {
    name: 'Weź 6!',
    summary:
      'Wszyscy zagrywają kartę jednocześnie; karty układają się w cztery rzędy. Kto zagra szóstą kartę w rzędzie, zabiera go. Gra kończy się, gdy ktoś przekroczy 66 byczych łbów; wygrywa najniższy wynik.',
    scoringHelp: 'Policz bycze łby na kartach zebranych w rundzie: to twój wynik rundy, który się sumuje.',
  },
  '7-wonders-duel': {
    name: '7 Wonders Duel',
    summary:
      '7 Wonders dla dwojga: bierz karty z układu przez trzy epoki. Można wygrać natychmiast przewagą militarną lub naukową; w przeciwnym razie punkty liczy się na końcu.',
    scoringHelp:
      'Zsumuj: budynki cywilne (niebieskie), naukowe (zielone) i handlowe (żółte), gildie, cuda, żetony postępu, 1 punkt za każde 3 monety oraz punkty z toru militarnego.',
    variants:
      'Zwycięstwo militarne lub naukowe natychmiast kończy grę: zapisz je, kończąc partię. Z dodatkiem Pantheon: Wielkie Świątynie zastępują gildie i dają 5, 12 lub 21 punktów za 1, 2 lub 3 świątynie; Afrodyta jest warta 9 punktów, Astarte 1 za każdą monetę pozostałą na jej karcie. Z dodatkiem Agora: każda kontrolowana Izba Senatu jest warta od 1 do 3 punktów; kontrola wszystkich sześciu daje natychmiastowe zwycięstwo.',
  },
  '7-wonders': {
    name: '7 Wonders',
    summary: 'Rozwijaj swoją cywilizację przez trzy epoki, wybierając karty z przekazywanych rąk. Wszystko liczy się na końcu.',
    scoringHelp:
      'Zsumuj siedem kategorii: cud, skarbiec (1 punkt za każde 3 monety), militaria (żetony), budynki cywilne (niebieskie), handlowe (żółte), nauka (zielone: liczba symboli każdego rodzaju do kwadratu plus 7 za każdy zestaw trzech różnych symboli) i gildie (fioletowe).',
  },
  'aventuriers-du-rail': {
    name: 'Wsiąść do Pociągu',
    summary: 'Dobieraj karty wagonów, by łączyć miasta i realizować bilety. Gra kończy się, gdy komuś prawie skończą się wagoniki.',
    scoringHelp:
      'Każda trasa punktuje według długości: 1, 2, 4, 7, 10 lub 15 punktów za 1 do 6 wagoników. Na koniec zrealizowany bilet dodaje swoją wartość, niezrealizowany ją odejmuje. Najdłuższa nieprzerwana trasa daje 10.',
    tieBreak:
      'Przy remisie wygrywa gracz z największą liczbą zrealizowanych biletów, a potem ten, kto ma najdłuższą trasę; jeśli remis trwa, zwycięstwo jest wspólne.',
  },
  azul: {
    name: 'Azul',
    summary:
      'Wybieraj płytki, by ozdobić swoją ścianę. Każda położona płytka punktuje według sąsiadów. Gra kończy się po rundzie, w której ktoś ukończy rząd.',
    scoringHelp:
      'Samotna płytka jest warta 1; w przeciwnym razie policz połączone płytki w jej rzędzie i kolumnie. Płytki na podłodze kosztują −1, −1, −2, −2, −2, −3, −3, ale suma nigdy nie spada poniżej 0. Na koniec: 2 za rząd, 7 za kolumnę, 10 za pełny kolor.',
    tieBreak: 'Przy remisie wygrywa gracz z największą liczbą ukończonych rzędów na ścianie; jeśli remis trwa, zwycięstwo jest wspólne.',
  },
  belote: {
    name: 'Belote',
    summary:
      'Gra w lewy talią 32 kart, zwykle w dwóch parach. Kto wybiera atut, musi zdobyć więcej niż przeciwnicy. Wygrywa para, która pierwsza osiągnie 1000 punktów.',
    scoringHelp:
      'Rozdanie jest warte 162 punkty (wliczając premię za ostatnią lewę, dix de der), plus 20 za belote-rebelote. Jeśli biorący zdobędzie mniej niż obrona, jest „dedans”: obrona dostaje wszystkie 162. Capot (wszystkie lewy): 252 punkty. Przy remisie 81-81 (litige) obrona dostaje swoje punkty, a punkty biorącego trafiają do drużyny, która wygra następne rozdanie. Meldunki (trójka 20, czwórka 50, piątka 100, karety od 100 do 200) liczą się, by pokonać obronę.',
    variants:
      'Wielu gra do 501 punktów zamiast 1000. Nie przy każdym stole gra się z meldunkami; karety siódemek i ósemek nie liczą się. Francuska federacja belote gra w klasyczną belote bez meldunków.',
  },
  briscola: {
    name: 'Briscola',
    summary:
      'Włoska gra w lewy talią 40 kart, z kolorem atutowym, briscolą, i bez obowiązku dokładania do koloru. W talii jest 120 punktów: kto zdobędzie co najmniej 61, wygrywa rundę. Grę wygrywa, kto pierwszy wygra 3 rundy.',
    scoringHelp:
      'Na koniec rundy policz swoje lewy: as 11, trójka 10, król 4, jeździec 3, walet 2, pozostałe 0. Wpisz 1 dla zwycięzcy i 0 dla pozostałych; przy 60 do 60 nikt nie dostaje punktu.',
    variants:
      'W 4 lub 6 osób gra się w dwóch drużynach: włącz „Gra drużynowa” w ustawieniach gry. Na krótką grę ustaw cel 2. W kartach francuskich dama zastępuje jeźdźca.',
  },
  burraco: {
    name: 'Burraco',
    summary:
      'Włoska krewna kanasty: w drużynach wykładacie karty tej samej wartości i sekwensy, a układ z co najmniej siedmiu kart to burraco. Kto pozbędzie się kart, bierze pozzetto, czyli drugą rękę z jedenastu kart. Gra kończy się, gdy drużyna przekroczy 2000 punktów; wygrywa najwyższy wynik.',
    scoringHelp:
      'Dodajcie karty wyłożone i odejmijcie te, które zostały na ręce: joker 30, dwójka 20, as 15, od ósemki do króla 10, od trójki do siódemki 5. Potem +200 za każde czyste burraco, +150 za półczyste burraco, +100 za burraco, w którym joker lub dwójka zastępuje kartę, +100 dla drużyny, która kończy rozdanie, −100 dla tej, która nie wzięła swojego pozzetto (0, jeśli nie wzięła go żadna). Wynik rundy może więc być ujemny.',
    variants:
      'Burraco jest półczyste, gdy ma siedem naturalnych kart po kolei i jokera lub dwójkę na końcu albo siedem kart tej samej wartości i jokera lub dwójkę. W turniejach gra się ustaloną liczbę rund, bez celu punktowego. We dwoje liczy się tak samo.',
  },
  cabanga: {
    name: 'Cabanga',
    summary:
      'Pozbądź się kart, zagrywając je w luki między wartościami; otwarcie luki pozwala innym przekazać ci karty. Gra kończy się, gdy ktoś osiągnie 18.',
    scoringHelp:
      'Każda karta pozostała w ręce kosztuje 1 punkt (wartości 1–3 i 16–18), 2 punkty (4–6 i 13–15) lub 3 punkty (7–12). Wygrywa najniższy wynik.',
  },
  canasta: {
    name: 'Kanasta',
    summary:
      'Drużynowa gra w układy, dwiema taliami z czterema jokerami: wykładacie karty tej samej wartości, a siedem razem tworzy kanastę. Potrzebna jest co najmniej jedna, żeby zakończyć rozdanie. Gra kończy się, gdy drużyna osiągnie 5000 punktów; wygrywa najwyższy wynik.',
    scoringHelp:
      'Dodajcie karty wyłożone i odejmijcie te, które zostały na ręce: joker 50, as i dwójka 20, od ósemki do króla 10, pozostałe 5. Potem +500 za każdą czystą kanastę, +300 za kanastę z jokerem lub dwójką, +100 za zakończenie rozdania (+200, jeśli cała ręka została wyłożona naraz) i +100 za każdą czerwoną trójkę (800 za wszystkie cztery). Drużyna, która nic nie wyłożyła, odejmuje swoje czerwone trójki.',
    variants:
      'We dwoje lub troje każdy gra dla siebie: wyłącz „Gra drużynowa” w ustawieniach gry. Pierwsze wyłożenie musi być warte co najmniej 50 punktów, 90 od łącznego wyniku 1500 i 120 od 3000. Drużynie z ujemnym wynikiem wystarczy 15 punktów. Nowoczesna kanasta amerykańska liczy inaczej i toczy się do 8500 punktów.',
  },
  carcassonne: {
    name: 'Carcassonne',
    summary:
      'Układaj płytki, budując drogi, miasta i klasztory, i stawiaj na nich swoich podwładnych. Punkty zdobywa się w trakcie gry i na końcu, gdy skończą się płytki.',
    scoringHelp:
      'Ukończona droga: 1 punkt za płytkę. Ukończone miasto: 2 za płytkę i 2 za herb. Otoczony klasztor: 9. Na koniec nieukończone obiekty dają 1 za płytkę (i za herb); każde ukończone miasto daje 3 rolnikom kontrolującym jego łąkę.',
  },
  cartographers: {
    name: 'Kartografowie',
    summary: 'Rysuj mapę przez cztery pory roku; w każdej porze dwa cele dają punkty.',
    scoringHelp:
      'Na koniec każdej pory roku podlicz jej dwa cele, dodaj monety i odejmij 1 za każde puste pole obok potwora. Wpisz tę sumę jako rundę danej pory roku.',
  },
  catan: {
    name: 'Catan',
    summary: 'Zbieraj surowce, by budować drogi, osady i miasta. Kto pierwszy osiągnie 10 punktów zwycięstwa w swojej turze, natychmiast wygrywa.',
    scoringHelp:
      'Osada 1 punkt, miasto 2, najdłuższa droga 2, największe rycerstwo 2, karta punktu zwycięstwa 1. Wpisuj sumę każdego gracza w każdej rundzie albo tylko na końcu.',
  },
  'chateau-combo': {
    name: 'Château Combo',
    summary: 'Werbuj postacie, by zbudować zamek 3 × 3 z kart, których efekty się łączą. Wszystko liczy się na końcu.',
    scoringHelp:
      'Każda karta w zamku punktuje zgodnie ze swoim efektem (według pozycji, sąsiadów, herbów…). Zakryta karta nie daje punktów. Zsumuj wszystko i dodaj 1 punkt za każdy pozostały klucz.',
  },
  chinchon: {
    name: 'Chinchón',
    summary:
      'Hiszpańska gra karciana: wymieniasz po jednej swoje siedem kart, by ułożyć grupy i sekwensy, i zamykasz, gdy na ręce zostało mało punktów. Gra kończy się, gdy ktoś przekroczy 100 punktów; wygrywa najniższy wynik.',
    scoringHelp:
      'Każdy zapisuje wartość kart, których nie ułożył; w hiszpańskiej talii 40 kart walet jest wart 8, jeździec 9, a król 10. Kto zamyka z siedmioma ułożonymi kartami, odejmuje 10 punktów: wpisz −10. Poza tym przypadkiem pozostali mogą przed liczeniem dołożyć swoje karty do układów zamykającego.',
    variants:
      'Przy wielu stołach chinchón, czyli siedem kolejnych kart jednego koloru, od razu wygrywa grę, niezależnie od wyniku. Często też kto przekroczy 100, odpada, a pozostali grają dalej: usuń wtedy cel i samodzielnie zakończ grę.',
  },
  codenames: {
    name: 'Tajniacy',
    summary: 'Dwie drużyny: szef wywiadu każdej drużyny naprowadza na swoje słowa jedną wskazówką naraz, unikając zabójcy.',
    scoringHelp: 'Gra nie ma punktów: dotknij drużyny, która wygrała rundę, i graj tyle rund, ile chcesz.',
  },
  coinche: {
    name: 'Coinche',
    summary:
      'Belote z licytacją, w dwóch parach. Drużyny licytują kontrakt (od 80 do 180 lub capot); wygrywająca licytację drużyna musi go zrealizować. Wygrywa drużyna, która pierwsza osiągnie ustaloną sumę.',
    scoringHelp:
      'Kontrakt zrealizowany: drużyna dostaje wartość kontraktu plus zdobyte punkty; obrona dostaje swoje punkty. Ugrany capot, zapowiedziany lub nie, daje domyślnie tylko 250; reguły gry pozwalają dodać zdobyte punkty. Kontrakt niezrealizowany: obrona dostaje 160 plus wartość kontraktu. Przy coinche punkty są podwojone; przy surcoinche – poczwórne. Meldunki (trójka 20, czwórka 50, piątka 100, karety od 100 do 200) pomagają ugrać kontrakt, a drużyna musi też zdobyć więcej niż obrona; domyślnie nie są podwajane.',
    variants:
      'Cel różni się między stołami: 1000, 1500 lub 2000 punktów. Podobnie liczenie: przy niektórych stołach liczy się tylko licytację (bez zdobytych punktów) albo inaczej liczy coinche. Niektóre stoły dodają kontrakty Bez Atu i Wszystko Atu. Tak liczy francuska federacja belote: kontrakt z coinche za 160, meldunki mnożone i dla zwycięzcy, capot za 250 plus licytacja, wyniki zaokrąglone do dziesiątek.',
  },
  'crack-list': {
    name: 'Crack List',
    summary:
      'Gra karciana w kategorie: zagraj kartę z literą, podając w ciągu 20 sekund słowo pasujące do tematu. Kto pierwszy pozbędzie się kart, wygrywa rundę.',
    scoringHelp: 'Gra nie ma punktów: wpisz 1 punkt zwycięzcy każdej rundy.',
    variants: 'Źródła różnią się co do końca: 3 rundy (wygrywa ten, kto wygrał najwięcej) albo do pierwszego, kto wygra 3 rundy.',
  },
  'dame-de-pique': {
    name: 'Kierki',
    summary: 'Gra w lewy, w której unika się kierów i damy pik. Gra kończy się, gdy ktoś osiągnie 100 punktów; wygrywa najniższy wynik.',
    scoringHelp:
      'Każdy zebrany kier jest wart 1 punkt, dama pik 13. Jeśli gracz zbierze wszystkie kiery i damę (strzał w księżyc), dostaje 0, a wszyscy pozostali po 26 albo, zależnie od stołu, odejmuje 26 od swojej sumy.',
    variants:
      'Wybierz w wariantach gry, jak liczy się strzał w księżyc: +26 dla każdego z pozostałych albo −26 dla strzelającego. Kierunek podawania i moment, od którego można wychodzić w kiery, różnią się przy stołach bez zmiany liczenia. Przy 3 lub 5 graczach usuwa się kilka niskich kart, by podzielić talię. Przy niektórych stołach walet karo odejmuje 10 punktów temu, kto go weźmie.',
  },
  darts: {
    name: 'Dart',
    summary:
      'Każdy rzuca w swojej kolejce trzy lotki w tarczę i odejmuje ich punkty od wyniku startowego, najczęściej 501. Wygrywa ten, kto pierwszy zejdzie dokładnie do 0.',
    scoringHelp:
      'Pole liczy się za swój numer, podwójnie na zewnętrznym pierścieniu, potrójnie na środkowym. Bull liczy 25, jego środek 50. Ostatnia lotka musi trafić w podwójne pole albo w środek: kolejka, która schodzi poniżej 0, zostawia 1 albo kończy na 0 bez podwójnego pola, się nie liczy.',
    variants:
      'Gra się też od 301 lub 701. Przy niektórych stołach trzeba zacząć od podwójnego pola, albo kończyć można dowolną lotką, albo podwójnym lub potrójnym polem („master”).',
  },
  dekal: {
    name: 'Dékal',
    summary: 'Zbuduj siatkę 4 × 4 z kart, wsuwając w każdej turze jedną kartę. Wszystko liczy się na końcu.',
    scoringHelp:
      'Wszystkie sąsiednie karty (bokiem, nie po skosie) o tej samej wartości znoszą się; zsumuj pozostałe karty. Wygrywa najniższy wynik.',
    tieBreak: 'Przy remisie wygrywa gracz, któremu zostało najmniej kart; jeśli remis trwa, zwycięstwo jest wspólne.',
    variants: 'Dla dłuższej gry graj rundy, aż ktoś osiągnie 100.',
  },
  dixit: {
    name: 'Dixit',
    summary:
      'Narrator podaje skojarzenie do ilustrowanej karty; pozostali dokładają pasującą kartę, a potem wszyscy głosują. Gra kończy się, gdy ktoś osiągnie 30 punktów.',
    scoringHelp:
      'Jeśli wszyscy albo nikt nie odgadną karty narratora: narrator dostaje 0, pozostali po 2. W przeciwnym razie narrator i ci, którzy odgadli, dostają po 3. Każdy gracz (oprócz narratora) dostaje też 1 punkt za każdy głos na swoją kartę.',
  },
  dominion: {
    name: 'Dominion',
    summary: 'Buduj talię, kupując karty w trakcie gry. Gra kończy się, gdy skończą się prowincje lub trzy stosy; wszystko liczy się na końcu.',
    scoringHelp:
      'Policz karty zwycięstwa w talii: posiadłość 1, księstwo 3, prowincja 6. Każda klątwa jest warta −1. Niektóre karty królestwa też punktują (ogrody…).',
  },
  doppelkopf: {
    name: 'Doppelkopf',
    summary:
      'Niemiecka gra w lewy talią 48 kart: dwaj gracze z damami trefl grają razem, a pozostali odkrywają to dopiero w trakcie gry. Gra się ustaloną liczbę rozdań; wygrywa najwyższy wynik.',
    scoringHelp:
      'Zwycięzcy dostają wartość rozdania, a przegrani tyle samo na minusie: suma zawsze wynosi 0. Licz 1 za grę, 1 więcej, jeśli wygra drużyna bez dam trefl, 2 za każdą zapowiedź Re lub Kontra, 1 za każdy próg, którego przegrani nie osiągnęli (90, 60, 30, bez lewy) i 1 za każdy zapowiedziany próg. Premie (lis, Charlie, Doppelkopf) są warte po 1, oprócz solo. Sam przeciw trzem solista zyskuje lub traci potrójną wartość.',
    variants:
      'W pięć osób rozdający pauzuje i dostaje 0. Na turniejach gra się 24 rozdania, w tym jedno obowiązkowe solo na gracza. Wiele stołów ma własne zasady: ustalcie je przed rozpoczęciem. Warianty gry dodają rozdania Bock, liczone podwójnie.',
  },
  'duck-and-cover': {
    name: 'Duck & Cover',
    summary: 'Przesuwaj wywołane kaczki, by przykryć kartę albo zanurkować obok niej. Trzy rundy.',
    scoringHelp:
      'Zsumuj widoczne plusknięcia (od 1 do 5) na swoich stosach. Jeśli kończysz rundę z jednym stosem, ta suma staje się ujemna. Wygrywa najniższy wynik po 3 rundach.',
    tieBreak: 'Przy remisie wygrywa gracz z najmniejszą liczbą widocznych kart na koniec 3. rundy; jeśli remis trwa, zwycięstwo jest wspólne.',
    variants: 'Warianty Rywalizacja, Presja (wartości ujemne podwojone w 3. rundzie) i Kooperacja.',
  },
  'flip-7': {
    name: 'Flip 7',
    summary:
      'Gra na szczęście: odkrywaj karty po jednej, ale powtórka oznacza utratę wszystkiego. Gra kończy się po rundzie, w której ktoś osiągnie 200 punktów.',
    scoringHelp:
      'Zsumuj karty z liczbami, podwój je, jeśli masz ×2, a potem dodaj modyfikatory (od +2 do +10). Siedem różnych liczb: +15 punktów. Powtórka: 0 za rundę.',
  },
  gwent: {
    name: 'Gwint',
    summary: 'Pojedynek na trzech rzędach z jedną ręką dziesięciu kart na całą grę; spasuj, by zakończyć rundę. Dwie wygrane rundy dają zwycięstwo.',
    scoringHelp: 'Rundę wygrywa gracz, którego karty na stole mają największą łączną siłę: wpisz mu 1 punkt.',
  },
  harmonies: {
    name: 'Harmonies',
    summary:
      'Kształtuj krajobrazy kolorowymi żetonami, by przyjmować zwierzęta. Gra kończy się, gdy skończy się zapas lub czyjaś plansza jest prawie pełna; wszystko liczy się na końcu.',
    scoringHelp: 'Zsumuj punkty za krajobraz (drzewa, góry, pola, budynki, woda, zgodnie z kartą pomocy) i za karty zwierząt.',
    variants:
      'Z dodatkiem Crescendo: każde ukończone Sanktuarium daje 3 punkty za każdy sąsiedni żeton w jednym z jego dwóch kolorów; każda kostka Szeptu 2 punkty sama na polu, 5 z kostką zwierzęcia.',
  },
  jungo: {
    name: 'Jungo',
    summary:
      'Nigdy nie zmieniaj kolejności kart w ręce; przebij układ na stole kartami, które leżą obok siebie w twojej ręce. Kto pierwszy pozbędzie się kart, wygrywa rundę.',
    scoringHelp: 'Gra nie ma punktów: wpisz 1 punkt zwycięzcy każdej rundy.',
    variants: 'Bez punktów: kto pierwszy pozbędzie się kart, wygrywa grę.',
  },
  kingdomino: {
    name: 'Kingdomino',
    summary: 'Zbuduj królestwo 5 × 5 z domino. Wszystko liczy się na końcu.',
    scoringHelp:
      'Dla każdej krainy (połączone pola jednego terenu) pomnóż liczbę pól przez liczbę koron; kraina bez koron jest warta 0. Zsumuj wszystkie krainy.',
    variants: 'Zasady zaawansowane: +10, jeśli zamek jest w centrum, +5, jeśli królestwo jest kompletne.',
  },
  klaverjas: {
    name: 'Klaverjas',
    summary:
      'Holenderska krewna belote, talią 32 kart i w dwóch parach: kto wybiera atut, musi zdobyć ponad połowę punktów. Gra się 16 rozdań; wygrywa najwyższy wynik.',
    scoringHelp:
      'Rozdanie jest warte 162 punkty, w tym 10 za ostatnią lewę, plus meldunki (roem): sekwens trzech kart 20, czterech 50, król i dama atutowa 20, cztery jednakowe karty 100 (walety 200 przy wielu stołach) oraz 100, jeśli para, która wybrała atut, weźmie wszystkie lewy. Jeśli nie zdobędzie więcej niż druga, dostaje 0, a przeciwnicy biorą wszystko, razem z meldunkami.',
    variants:
      'Niektórzy grają do 1500 punktów zamiast 16 rozdań: ustaw cel i usuń liczbę rund. Gdy para kontruje (kraken), zwycięzcy biorą wszystkie punkty rozdania, podwojone. W wariantach gry wybierz, czy cztery walety są warte 100 czy 200, czy kontra mnoży także meldunki i czy capot obrony daje 100.',
  },
  'le-baron': {
    name: 'Le Baron',
    summary: 'Zagrywaj karty do pięciu rzędów; szósta karta albo szósta głowa jednego koloru oznacza zabranie rzędu. Wszystko liczy się na końcu.',
    scoringHelp: '1 punkt karny za każdy zebrany byczy łeb (karty Barona są warte 6). Wygrywa najniższy wynik.',
    variants: 'Wariant: łby liczą się na plus i wygrywa najwyższy wynik.',
  },
  'les-cinq-rois': {
    name: 'Les Cinq Rois',
    summary:
      'Remik w pięciu kolorach: ręka rośnie o jedną kartę w każdym rozdaniu (od 3 do 13 kart), a dżoker się zmienia. Łącznie jedenaście rozdań.',
    scoringHelp:
      'Kto wyłoży wszystko, dostaje 0. Pozostali liczą pozostałe karty: od 3 do 10 według wartości, walet 11, dama 12, król 13, dżoker rozdania 20, joker 50.',
    variants: 'Gra ekspresowa: zacznij od późniejszego rozdania.',
  },
  'level-8': {
    name: 'Level 8',
    summary: 'Wykonaj osiem wymaganych układów, jeden po drugim. Kto pierwszy ukończy poziom 8, wygrywa.',
    scoringHelp:
      'Twój wynik to twój poziom. W każdej rundzie: +2 dla tego, kto pozbędzie się kart, +1 dla tych, którzy wyłożyli swój układ, 0 dla pozostałych.',
  },
  ligretto: {
    name: 'Ligretto',
    summary:
      'Gra na refleks: wszyscy jednocześnie zagrywają karty na środek, w kolorowych ciągach. Runda kończy się, gdy ktoś opróżni swój stos Ligretto.',
    scoringHelp: 'Każda karta zagrana na środek daje 1 punkt; każda karta pozostała w stosie Ligretto kosztuje 2.',
  },
  'love-letter': {
    name: 'Love Letter',
    summary: 'Każdy trzyma jedną kartę: dobierz, zagraj jedną i eliminuj rywali. Rundę wygrywa ostatni gracz w grze albo ten z najwyższą kartą.',
    scoringHelp:
      'Zwycięzca rundy dostaje żeton przychylności (wpisz 1 punkt). W edycji z 2019 roku Szpieg daje jeszcze jeden żeton jedynemu graczowi, który go zagrał lub odrzucił.',
    variants: 'Potrzebne żetony według liczby graczy: 6 przy 2, 5 przy 3, 4 przy 4, 3 przy 5 lub 6.',
  },
  'maudit-mot-dit': {
    name: 'Maudit Mot Dit',
    summary: 'Naprowadź na słowo dokładnie zapowiedzianą liczbą jednowyrazowych wskazówek. Każdy podaje wskazówki dwa razy.',
    scoringHelp:
      'Odgadnięte dokładnie przy zapowiedzianej liczbie wskazówek: zgadujący i podający dostają po tyle punktów. Odgadnięte wcześniej: punktuje tylko zgadujący. Na koniec Pech −1 i Klątwa −4.',
  },
  rami: {
    name: 'Remik',
    summary:
      'Gra w układy dwiema taliami: wykładasz grupy i sekwensy, żeby pierwszy pozbyć się kart, co kończy rozdanie. Gra kończy się, gdy ktoś osiągnie 1000 punktów; wygrywa najniższy wynik.',
    scoringHelp:
      'Kto pozbył się wszystkich kart, dostaje 0. Pozostali liczą karty, które im zostały: od dwójki do dziesiątki według wartości, figury 10, as 11, joker 20.',
    variants:
      'Przy niektórych stołach kto nic jeszcze nie wyłożył, dostaje 100, ręka wyłożona w całości naraz podwaja punkty pozostałych, a joker liczy się za 25 lub 50. Cel też bywa inny: zmień go przed grą albo ustal liczbę rund.',
  },
  scopa: {
    name: 'Scopa',
    summary:
      'Włoska gra karciana: kartą z ręki zabierasz ze stołu kartę tej samej wartości albo kilka, które razem tyle dają. Opróżnienie stołu jednym ruchem to scopa. Gra kończy się, gdy ktoś osiągnie 11 punktów; wygrywa najwyższy wynik.',
    scoringHelp:
      'W każdej rundzie: 1 punkt za każdą scopę, 1 za najwięcej kart, 1 za najwięcej monet (lub kar), 1 za siódemkę monet i 1 za najlepszą primierę. Przy remisie nikt nie dostaje punktu. Primiera: dodaj swoją najlepszą kartę każdego koloru (7: 21, 6: 18, as: 16, 5: 15, 4: 14, 3: 13, 2: 12, figura: 10). O primierę walczy tylko ten, kto ma kartę każdego koloru. Zabranie ostatnich kart rundy nie jest scopą.',
    variants:
      'W 4 lub 6 osób gra się w dwóch drużynach: włącz „Gra drużynowa” w ustawieniach gry. Niektórzy grają do 16 lub 21 punktów. Przy remisie na koniec rozgrywa się jeszcze jedną rundę.',
  },
  skat: {
    name: 'Skat',
    summary:
      'Wielka niemiecka gra w lewy talią 32 kart: po licytacji jeden gracz sam rozgrywa kontrakt przeciwko dwóm pozostałym. Gra się ustaloną liczbę rozdań; wygrywa najwyższy wynik.',
    scoringHelp:
      'Punkty dostaje tylko rozgrywający. Wartość kontraktu: karo 9, kier 10, pik 11, trefl 12 lub grand 24, razy liczba szczytów (najwyższych kolejnych atutów, posiadanych lub brakujących) plus 1, i jeszcze po 1 za każde z tych: z ręki, sznajder (najwyżej 30 punktów dla przegranych), szwarc (ani jednej lewy) i ich zapowiedzi. Null (bez żadnej lewy): 23, z ręki 35, otwarta 46, otwarta z ręki 59. Kontrakt przegrany: odejmuje się podwójną wartość.',
    variants:
      'We czworo rozdający pauzuje i dostaje 0. Na turniejach gra się 48 rozdań we czworo i 36 we troje. Nie ma celu punktowego: ustal liczbę rund przed grą albo skończ, kiedy chcesz. Warianty gry dodają kontrę i punkty turniejowe. Ramsch wpisuje się ręcznie.',
  },
  sueca: {
    name: 'Sueca',
    summary:
      'Najpopularniejsza gra karciana w Portugalii, talią 40 kart i w dwóch parach: trzeba zdobyć ponad 60 ze 120 punktów w talii. Wygrywa para, która pierwsza zdobędzie 4 duże punkty.',
    scoringHelp:
      'Policzcie swoje lewy: as 11, siódemka 10, król 4, walet 3, dama 2, pozostałe 0. Para, która ma ponad 60, dostaje 1 duży punkt, 2 od 91 punktów, 4 za wszystkie lewy. Przy 60 do 60 nikt nie dostaje punktu, a następna runda jest warta o 1 duży punkt więcej.',
  },
  triominos: {
    name: 'Triominos',
    summary:
      'Domino w trójkątach: kładzie się płytki tak, by liczby na wspólnych bokach się zgadzały. We dwoje każdy bierze 9 płytek, w trzy lub cztery osoby po 7. Często gra się kilka rund, do 400 punktów.',
    scoringHelp:
      'Każda położona płytka daje sumę swoich trzech liczb; most +40, sześciokąt +50, podwójny sześciokąt +60, potrójny sześciokąt +70. Każda dobrana płytka kosztuje 5 punktów, a 10 więcej, jeśli po 3 dobraniach nadal nie można zagrać; przy pustej puli pasuje się bez kary. Kto opróżni stojak, dostaje 25 punktów plus liczby pozostałe na stojakach innych; gdy gra się zablokuje, każdy odejmuje liczby ze swoich płytek. Na koniec rundy zapiszcie sumę każdego gracza.',
    variants:
      'Pierwsza płytka i niektóre premie różnią się zależnie od wydania (Classic, Deluxe, rodzinne). Bez docelowego wyniku jedna runda wyłania zwycięzcę.',
  },
  'uno-flip': {
    name: 'Uno Flip',
    summary:
      'Uno z dwiema stronami: karta Flip odwraca wszystkie karty, z jasnej strony na dużo ostrzejszą ciemną. Wygrywa, kto pierwszy zdobędzie 500 punktów.',
    scoringHelp:
      'Zwycięzca rundy dostaje punkty za karty pozostałe u innych, liczone według strony, na której skończyła się runda. Jasna strona: cyfry według wartości, +1 10, Zmiana kierunku, Stop i Flip 20, dzika karta 40, dzika karta +2 50. Ciemna strona: +5, Zmiana kierunku i Flip 20, Stop dla wszystkich 30, dzika karta 40, dzika karta dobierz kolor 60.',
    variants:
      'Wariant z zasad: każdy liczy karty z własnej ręki, a gdy ktoś osiągnie 500 punktów, wygrywa najniższy wynik (ustaw „Wygrywa najniższy wynik”).',
  },
  'uno-no-mercy': {
    name: 'Uno No Mercy',
    summary: 'Uno bez litości: karty +6 i +10, kumulujące się kary, 7 do zamiany rąk i 0 do ich przekazania dalej. Gracz z 25 kartami w ręce odpada.',
    scoringHelp:
      'Zasady nie liczą punktów: rundę wygrywa, kto pierwszy pozbędzie się kart, albo ostatni gracz, który został w grze. Zapisujcie 1 punkt za wygraną rundę.',
    variants:
      'Przy niektórych stołach liczy się karty przegranych, jak w Uno. Łagodniejsza gra usuwa odpadanie przy 25 kartach. Zależnie od wydania gra od 2 do 6 lub od 2 do 8 osób.',
  },
  kems: {
    name: 'Kems',
    summary:
      'Drużynowa gra karciana: każdy próbuje zebrać cztery karty tej samej wartości i daje znać partnerowi umówionym wcześniej tajnym znakiem. Partner woła „Kems”; przeciwnicy, którzy wypatrzyli znak, wołają „Kontra-Kems”.',
    scoringHelp:
      'Trafny Kems lub Kontra-Kems daje 1 punkt drużynie, która go woła, podwójny Kems (obaj partnerzy mają karetę) 2 punkty. Błędne wołanie daje 1 punkt przeciwnikom.',
    variants:
      'Nie ma oficjalnego celu: 5 punktów pasuje na pierwszą grę. W 6 lub 8 osób gra się w 3 lub 4 drużynach. Wariant KEMPS: drużyna, która przegra rundę, dostaje literę, a pierwsza, która ułoży KEMPS, przegrywa (ustaw „Wygrywa najniższy wynik” z celem 5). Niektórzy dają 2 punkty za Kems i 4 za podwójny Kems.',
  },
  manille: {
    name: 'Manille',
    summary:
      'Gra w lewy 32 kartami w dwóch parach, w której dziesiątka, manille, jest najwyższą kartą. Każde rozdanie jest warte 68 punktów; punktuje tylko drużyna, która zdobędzie ponad 34.',
    scoringHelp:
      'Dziesiątka 5, as 4, król 3, dama 2, walet 1, do tego 1 punkt za lewę: 68 na rozdanie. Zwycięska drużyna dostaje punkty powyżej 34 (42 do 26: 8 punktów), podwojone bez atu. Przy 34-34 rozdanie się nie liczy.',
    variants:
      'Nie ma oficjalnego celu: ustalcie go przed grą w ustawieniach gry. Manille gra się na milcząco, z rozmową lub jako coinchée; kontraktów coinchée kalkulator nie obsługuje. Kontrę i rekontrę włącza się w wariantach gry.',
  },
  'mille-bornes': {
    name: 'Mille Bornes',
    summary:
      'Wyścig samochodowy w kartach: wykładasz kilometry, by dojechać dokładnie do 1000, spowalniasz rywali (stop, przebita opona…) i chronisz się kartami ochrony. Gra toczy się przez kilka rund, do 5000 punktów.',
    scoringHelp:
      'W każdej rundzie: 1 punkt za kilometr, 100 za kartę ochrony (+300 za wszystkie cztery) i 300 za coup fourré. Strona, która dojedzie do 1000 km, dostaje 400 więcej, +300 za opóźnioną akcję (talia wyczerpana), +300 za bezpieczną trasę (bez karty 200 km) i +500 za shutout (rywale nie mają żadnych km).',
    variants: 'We czworo gra się często w dwóch parach, a w sześcioro w trzech drużynach: włącz „Gra drużynowa” w ustawieniach gry.',
  },
  'mille-sabords': {
    name: 'Mille Sabords',
    summary:
      'Piracka gra w kości: rzucaj ponownie, dopóki się odważysz, ale trzy czaszki oznaczają utratę wszystkiego. Gdy ktoś osiągnie 6000 punktów, pozostali grają ostatnią turę.',
    scoringHelp:
      'Zestawy jednakowych ścianek: 3 = 100, 4 = 200, 5 = 500, 6 = 1000, 7 = 2000, 8 = 4000. Każdy diament i moneta są warte dodatkowo 100. Pełna skrzynia (każda kość punktuje): +500. Dobrana karta zmienia turę (pirat ×2, wyspa czaszek…).',
  },
  mito: {
    name: 'Mito',
    summary: 'Gra na pozbywanie się kart, w której wolno oszukiwać pod okiem Strażnika. Graj tyle rund, ilu jest graczy.',
    scoringHelp:
      'Gdy ktoś pozbędzie się kart, pozostali liczą swoje karty: 1 punkt za szarą kartę, 5 za kartę akcji, 10 za Mito. Wygrywa najniższy wynik.',
  },
  moustache: {
    name: 'Moustache',
    summary: 'Gra w lewy w drużynach losowanych od nowa w każdej rundzie; co rundę dochodzi nowa zasada. Cztery rundy, jeden indywidualny zwycięzca.',
    scoringHelp:
      'Drużyna z największą liczbą gwiazdek wygrywa rundę, a każdy jej członek dobiera żeton Pucharu: wpisz wartość żetonu. Wygrywa najwyższy wynik po 4 rundach.',
  },
  'mouton-mouton': {
    name: 'Mouton-Mouton',
    summary: 'Partnerzy jednocześnie kończą to samo zdanie i muszą powiedzieć to samo słowo.',
    scoringHelp:
      'Każda zgodność daje kartę; zabezpiecz karty albo graj dalej, a pomyłka oznacza utratę niezabezpieczonych. Wpisz karty zdobyte przez każdą drużynę.',
    variants: 'Wersja ekspresowa: wygrywa drużyna, która pierwsza zdobędzie 7 kart.',
  },
  odin: {
    name: 'Odin',
    summary:
      'Gra na pozbywanie się kart: zagraj wyższą wartość niż na stole, a potem weź z powrotem jedną z leżących tam kart. Gra kończy się po rundzie, w której ktoś osiągnie 15.',
    scoringHelp: 'Kto pozbędzie się kart, dostaje 0; pozostali dostają 1 punkt za każdą pozostałą kartę. Wygrywa najniższy wynik.',
    variants: 'Celem może być 10, 20 lub więcej albo jedna runda.',
  },
  papayoo: {
    name: 'Papayoo',
    summary:
      'Gra w lewy, w której unika się zbierania punktów. Specjalny kolor, Payoo, jest wart punkty, a losowo wybrana 7 kosztuje dużo. Wygrywa najniższy wynik. Liczbę rund ustala się przed rozpoczęciem.',
    scoringHelp:
      'Każda zebrana karta Payoo jest warta swoją wartość (od 1 do 20). Siódemka koloru wylosowanego na rundę (Papayoo) jest warta 40 punktów. W rundzie rozdziela się łącznie 250 punktów. Jeśli runda nie sumuje się do 250, ktoś się pomylił w liczeniu.',
    variants:
      'Gra na 4 rundy trwa około 30 minut: ustaw liczbę rund przy rozpoczęciu gry. Przy 7 lub 8 graczach przed rozdaniem usuwa się cztery karty „1”.',
  },
  'pili-pili': {
    name: 'Pili Pili',
    summary: 'Gra w lewy: każdy zapowiada, ile lew weźmie, potem zagrywa się karty od 1 do 55. Gra kończy się, gdy ktoś zbierze 7 Pili.',
    scoringHelp: 'Każda lewa różnicy względem zapowiedzi kosztuje 1 Pili. Wygrywa ten, kto ma najmniej Pili.',
  },
  presages: {
    name: 'Présages',
    summary:
      'Drużynowa gra w lewy z kartami mocy. Rundę wygrywa drużyna, której członek kończy turę z jedną kartą; dwie wygrane rundy dają zwycięstwo.',
    scoringHelp: 'Gra nie ma punktów: wpisz 1 punkt zwycięzcy każdej rundy.',
  },
  punto: {
    name: 'Punto',
    summary:
      'Kładź karty obok innej albo na niższej, by ułożyć linię ze swoich. Pierwsza pełna linia wygrywa rundę; dwie wygrane rundy dają zwycięstwo.',
    scoringHelp: 'Gra nie ma punktów: wpisz 1 punkt zwycięzcy każdej rundy.',
  },
  babyfoot: {
    name: 'Piłkarzyki',
    summary:
      'Dwie strony, w pojedynkę lub w parach, poruszają drążkami z zawodnikami, by wbić piłkę do bramki rywali. Mecze następują po sobie; ranking liczy wygrane mecze.',
    scoringHelp:
      'Każdy gol to 1 punkt. Mecz wygrywa strona, która pierwsza zdobędzie wybraną liczbę goli: 5 w zawodach międzynarodowych, gdzie często trzeba wygrać trzy sety, w barach często 10 lub 11. W barach czasem gra się według zasad domowych, wybieranych w zasadach partii: demi (gol zdobyty z rzędu pomocników) może zostać w zawieszeniu do następnego gola albo być karane, a gamelle (piłka, która wpada do bramki i z niej wypada) odbiera punkt drużynie, która ją traci.',
  },
  'ping-pong': {
    name: 'Tenis stołowy',
    summary: 'Dwóch graczy odbija piłeczkę nad siatką. Mecze następują po sobie; ranking liczy wygrane mecze.',
    scoringHelp:
      'Set wygrywa się do 11 punktów z 2 punktami przewagi. Serwis zmienia się co 2 punkty, a od 10–10 po każdym punkcie. Mecz gra się do 3, 5 lub 7 setów.',
  },
  petanque: {
    name: 'Petanka',
    summary:
      'Dwie drużyny rzucają kule jak najbliżej świnki: jeden na jednego, w parach lub w trójkach. Wygrywa pierwsza drużyna, która zdobędzie 13 punktów.',
    scoringHelp:
      'W każdej rozgrywce punktuje tylko jedna drużyna: 1 punkt za każdą kulę bliżej świnki niż najlepsza kula rywali, najwyżej 6, a jeden na jednego 3. Gdy świnka wypadnie z gry i tylko jedna drużyna ma jeszcze kule, dostaje 1 punkt za każdą niezagraną kulę; w innym razie rozgrywka jest nieważna.',
    variants: 'Niektóre turnieje gra się do 11 punktów; cel ustawia się w edytorze gry.',
  },
  molkky: {
    name: 'Mölkky',
    summary: 'Po kolei rzuca się drewnianym kijem w dwanaście numerowanych kręgli. Wygrywa ten, kto pierwszy zdobędzie dokładnie 50 punktów.',
    scoringHelp:
      'Jeden przewrócony kręgiel daje swój numer; kilka daje ich liczbę. Przekroczenie 50 cofa do 25. Trzy pudła z rzędu eliminują gracza, który wraca do 0. Gdy zostaje tylko jeden gracz, wygrywa z wynikiem 50 punktów.',
    variants: 'Przy niektórych stołach gracz po trzech pudłach zostaje w grze i tylko wraca do 0. Wybiera się to w edytorze gry.',
  },
  palet: {
    name: 'Palet bretoński',
    summary:
      'Rzuca się żeliwne krążki na deskę, jak najbliżej mistrza, małego krążka rzuconego jako pierwszy. Wygrywa pierwsza drużyna, która zdobędzie 12 punktów.',
    scoringHelp:
      'W każdej rozgrywce punktuje tylko jedna drużyna: 1 punkt za każdy krążek bliżej mistrza niż najlepszy krążek rywali. Krążek leżący na mistrzu bije wszystkie inne. Przy równej odległości nikt nie punktuje.',
    variants: 'W zawodach finały gra się do 15 punktów; cel ustawia się w edytorze gry.',
  },
  qwirkle: {
    name: 'Qwirkle',
    summary: 'Kładź płytki w linie jednego koloru lub jednego kształtu. Gra kończy się, gdy ktoś położy ostatnią płytkę.',
    scoringHelp:
      'Każda utworzona lub przedłużona linia daje 1 punkt za płytkę. Pełna linia sześciu płytek (Qwirkle) jest warta 12. Kto pierwszy pozbędzie się płytek, dostaje dodatkowo 6.',
  },
  qwixx: {
    name: 'Qwixx',
    summary:
      'Gra w kości typu „rzuć i wpisz”: skreślaj liczby w czterech kolorowych rzędach, zawsze od lewej do prawej. Gra kończy się po czwartej karze jednego gracza lub gdy dwa rzędy są zamknięte.',
    scoringHelp:
      'W każdym rzędzie liczba krzyżyków daje punkty: 1, 3, 6, 10, 15, 21, 28… (1 krzyżyk = 1, 2 = 3, 3 = 6 i tak dalej). Zsumuj cztery rzędy i odejmij 5 za każdą karę.',
  },
  rummikub: {
    name: 'Rummikub',
    summary: 'Wykładaj szeregi i grupy płytek z liczbami, przestawiając to, co już leży na stole. Kto pierwszy wyłoży wszystko, wygrywa rundę.',
    scoringHelp: 'Przegrani dostają sumę pozostałych płytek na minus (joker: 30). Zwycięzca dostaje sumę tych kar na plus.',
  },
  scrabble: {
    name: 'Scrabble',
    summary:
      'Układaj słowa na planszy z płytek z literami. Każde słowo punktuje według liter i premiowanych pól. Gra kończy się, gdy woreczek jest pusty i ktoś wyłożył wszystkie płytki, albo gdy nikt nie może już zagrać. Wygrywa najwyższy wynik.',
    scoringHelp:
      'Zsumuj wartości liter; premie literowe i słowne liczą się podwójnie lub potrójnie, tylko w ruchu, w którym się na nich kładzie. Liczy się każde ułożone lub przedłużone słowo, a blank jest wart 0, ale korzysta z premii słownych. Wyłożenie wszystkich siedmiu płytek naraz: +50. Na koniec każdy odejmuje pozostałe litery; kto skończył, dodaje litery pozostałych, chyba że gra kończy się blokadą.',
    variants:
      'W Scrabble Duplikat wszyscy grają tymi samymi literami i szukają najlepszego ruchu. Zasady turniejowe używają oficjalnej listy słów i karzą nietrafne sprawdzenia.',
  },
  'skull-king': {
    name: 'Skull King',
    summary:
      'Gra w lewy w 10 rundach: w rundzie N każdy dostaje N kart i zapowiada, ile lew weźmie. Trzeba trafić w zapowiedź. Wygrywa najwyższy wynik.',
    scoringHelp:
      'Zapowiedź trafiona: 20 punktów za każdą zapowiedzianą lewę plus premie (przejęcia i karty specjalne). Zapowiedź chybiona: −10 za każdą lewę różnicy. Zapowiedź zero: 10 × numer rundy, jeśli trafiona, w przeciwnym razie tyle samo na minus.',
  },
  skyjo: {
    name: 'Skyjo',
    summary:
      'Każdy stara się skończyć z najniższą siatką kart. Runda kończy się, gdy ktoś odkryje wszystkie swoje karty; gra kończy się, gdy ktoś osiągnie 100 punktów. Wygrywa najniższy wynik.',
    scoringHelp:
      'Na koniec rundy zsumuj karty w swojej siatce (od −2 do 12). Trzy jednakowe karty w kolumnie są odrzucane i się nie liczą. Jeśli gracz, który zakończył rundę, nie jest jedyną osobą z najniższym wynikiem (remis też się liczy), jego wynik rundy jest podwajany, gdy jest dodatni.',
  },
  'smile-life': {
    name: 'Smile Life',
    summary: 'Buduj swoje życie z kart (studia, praca, miłość, dzieci…), podczas gdy inni zastawiają na ciebie pułapki. Wszystko liczy się na końcu.',
    scoringHelp: 'Zsumuj uśmiechy widoczne na kartach przed tobą.',
  },
  'speed-bac': {
    name: 'Speed Bac',
    summary:
      'Ustna, symultaniczna gra w kategorie: pozbywaj się kart z literami, podając słowo do odkrytych tematów. Gra kończy się, gdy ktoś osiągnie 40.',
    scoringHelp: 'Każda błyskawica na kartach pozostałych w ręce to 1 punkt karny. Wygrywa najniższy wynik.',
    variants: 'Wersja ekspresowa: po 3 karty i cel 20.',
  },
  splendor: {
    name: 'Splendor',
    summary: 'Zbieraj klejnoty, by kupować karty rozwoju i przyciągać arystokratów. Gdy ktoś osiągnie 15 punktów prestiżu, dokończcie rundę.',
    scoringHelp: 'Zsumuj punkty prestiżu z kart i arystokratów (po 3).',
    tieBreak: 'Przy remisie wygrywa gracz, który kupił najmniej kart rozwoju.',
  },
  tarot: {
    name: 'Tarot francuski',
    summary:
      'Gra w lewy talią 78 kart. W każdym rozdaniu biorący licytuje kontrakt i gra przeciwko pozostałym; potrzebuje liczby punktów zależnej od liczby posiadanych bouts (oudlers). Grajcie ustaloną liczbę rozdań.',
    scoringHelp:
      'Wymagane punkty według bouts: 56 (brak), 51 (1), 41 (2), 36 (3). Wynik kontraktu = (25 + różnica) × mnożnik: petite ×1, garde ×2, garde sans ×4, garde contre ×6. Dodaj petit au bout (10 × mnożnik) i poignées (20, 30 lub 40). Każdy obrońca płaci ten wynik biorącemu albo go otrzymuje, jeśli kontrakt upadnie: wyniki rozdania zawsze sumują się do 0. Szlem: +400 zapowiedziany i ugrany, +200 niezapowiedziany, −200 zapowiedziany i przegrany; jeśli obrona weźmie wszystkie lewy, każdy obrońca dostaje 200 więcej. Pół punktu trafia zawsze do strony wygrywającej.',
    variants:
      'W 5 graczy biorący wywołuje króla i gra z tajnym partnerem, który dostaje jedną trzecią udziału (biorący dwie trzecie). Jeśli wezwany król leży w psie, rozgrywający gra sam.',
  },
  'time-s-up': {
    name: 'Time’s Up!',
    summary:
      'Gra drużynowa: naprowadź swoją drużynę na słynne nazwiska w trzech rundach z tymi samymi kartami. Najpierw opisujesz swobodnie, potem jednym słowem, potem pantomimą.',
    scoringHelp: 'W każdej rundzie każda drużyna dostaje 1 punkt za każdą odgadniętą kartę.',
  },
  'train-mexicain': {
    name: 'Mexican Train',
    summary:
      'Domino: przedłużaj swój pociąg albo wspólny pociąg meksykański. Runda kończy się, gdy ktoś wyłoży wszystkie swoje kostki; z kompletem do podwójnej 12 grajcie 13 rund.',
    scoringHelp:
      'Na koniec rundy każdy sumuje oczka na pozostałych kostkach. Wygrywa najniższy wynik po 13 rundach. Runda kończy się też, gdy nikt nie może już grać.',
    variants: 'Wielu liczy podwójne zero jako 50 punktów zamiast 0.',
  },
  uno: {
    name: 'Uno',
    summary:
      'Każdy stara się pozbyć kart, dopasowując kolor lub liczbę. Kto pierwszy nie ma kart, wygrywa rundę. Wygrywa ten, kto pierwszy osiągnie 500 punktów.',
    scoringHelp:
      'Zwycięzca rundy dostaje punkty za karty pozostałe w rękach innych: liczby według wartości, Weź dwie, Zmiana kierunku i Stop po 20 punktów, Zmiana koloru i Weź cztery po 50 punktów. Pozostali dostają 0. Karty bonusowe niektórych wydań są warte 40 punktów. Jeśli ostatnia karta to Weź dwie lub Weź cztery, następny gracz dobiera przed liczeniem.',
    variants:
      'Popularny wariant: każdy liczy karty pozostałe we własnej ręce, a kto pierwszy osiągnie 500 punktów, przegrywa (ustaw „Najniższy wynik wygrywa” z celem 500). Wiele rodzin gra też bez punktów.',
  },
  'welcome-to': {
    name: 'Welcome To…',
    summary: 'Gra typu „odkryj i wpisz”: numeruj domy przy trzech ulicach, wybierając spośród wspólnych kombinacji. Wszystko liczy się na końcu.',
    scoringHelp:
      'Na dole arkusza są kategorie: plany miasta, parki, baseny, agencje pośrednictwa pracy, osiedla. Zsumuj je i odejmij domy bis oraz odrzucone pozwolenia.',
  },
  wingspan: {
    name: 'Na skrzydłach',
    summary: 'Przyciągaj ptaki do swoich rezerwatów i łącz ich zdolności przez cztery rundy. Wszystko liczy się na końcu.',
    scoringHelp:
      'Zsumuj: punkty ptaków, karty bonusowe, cele końca rundy, 1 za jajo, 1 za pokarm zmagazynowany na kartach, 1 za kartę wsuniętą pod ptaka.',
  },
  yams: {
    name: 'Yahtzee',
    summary:
      'Rzucaj pięcioma kośćmi do trzech razy, by tworzyć układy, a potem wpisz wynik w jedną rubrykę arkusza. Po 13 turach wygrywa najwyższy wynik.',
    scoringHelp:
      'Górna część: od jedynek do szóstek, policz kości o tej wartości; 63 lub więcej daje premię 35 punktów. Dolna część: trójka i kareta (suma wszystkich pięciu kości), full 25, mały strit 30, duży strit 40, Yahtzee 50, szansa (suma kości). W każdej turze wypełnia się jedną wybraną rubrykę, zerem, jeśli brakuje układu; każda rubryka służy tylko raz. Każde kolejne Yahtzee daje 100, jeśli rubryka Yahtzee ma już 50.',
    variants:
      'Wartości w dolnej części, premia górnej części i premia za kolejne Yahtzee różnią się w zależności od rodziny; niektóre arkusze mają dodatkowe rubryki (minimum, maksimum…).',
  },
  cascadia: {
    name: 'Cascadia',
    summary:
      'Układacie krajobraz z kafli i rozmieszczacie na nim zwierzęta według wzorów. Każdy rozgrywa dwadzieścia tur, a potem wszystko się liczy.',
    scoringHelp:
      'Dodajcie: punkty za każde zwierzę (niedźwiedź, wapiti, łosoś, myszołów, lis) według jego karty, największy obszar każdego siedliska z premiami za przewagę i po 1 za każdy pozostały żeton natury.',
  },
  everdell: {
    name: 'Everdell',
    summary: 'Budujecie miasto leśnych zwierzątek, wysyłając robotników i zagrywając karty, pora roku po porze roku. Wszystko liczy się na końcu.',
    scoringHelp: 'Dodajcie: wartość kart w swoim mieście, żetony punktów, premie z kart dobrobytu, podróż i zrealizowane wydarzenia.',
  },
  'terraforming-mars': {
    name: 'Terraformacja Marsa',
    summary:
      'Każdy prowadzi korporację, która czyni Marsa zdatnym do życia, podnosząc temperaturę, poziom tlenu i oceany. Gdy wszystkie trzy osiągną maksimum, liczy się punkty.',
    scoringHelp:
      'Dodajcie: współczynnik terraformacji, nagrody i kamienie milowe, po 1 za obszar zieleni, po 1 za zieleń przy każdym swoim mieście oraz punkty z kart (niektóre je odejmują).',
  },
};

/** Every catalogue game's name and guide in Polish. */
export default pl;
