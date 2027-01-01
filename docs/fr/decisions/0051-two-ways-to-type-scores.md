# 0051 — Les scores se saisissent au clavier de Scorify, ou à celui du téléphone

**Statut.** Acceptée le 2026-12-31.

**Contexte.** Le pavé de chiffres d'un iPhone n'a ni signe moins, ni touche de retour. React Native dessine alors un bouton
« Suivant » qui flotte au-dessus du pavé, et qui cache la ligne en cours de saisie. Pour un score négatif, il fallait ouvrir le clavier
de lettres. Dans une feuille, `KeyboardAvoidingView` se trompe en plus de la hauteur que la feuille laisse au-dessus d'elle, et
la dernière case passe sous le clavier.

**Décision.**

- **Le clavier de Scorify est celui par défaut** (`NumberPad`), le même sur Android et iPhone : les chiffres, « ± » ou la virgule selon le
  champ, effacer, fermer, puis « Suivant » ou « OK ». Dans une case qu'on vient d'ouvrir, le premier chiffre remplace le score déjà écrit,
  et « effacer » le vide, comme un texte sélectionné ; « ± » en change le signe.
- **Un réglage rend le clavier du téléphone** (`SCORE_KEYS`). Sur iPhone, le pavé de chiffres sert partout, sous une barre qui fait
  partie de la page (`KeyboardBar`) : « ± » quand le score peut être négatif, puis « Suivant » ou « OK ». Le clavier d'Android a déjà
  ces touches.
- **Un seul champ se saisit à la fois**, et l'app le connaît (`NumberEntryProvider`) : la barre, le pavé, le pied de page et le défilement
  le suivent. Le pavé compte comme un clavier ouvert (`useKeyboardCover`).
- **Le clavier de Scorify se dessine d'après la fenêtre** (`numberPadLayoutOf`), pas d'après l'appareil. Ses touches font
  au moins 48 pt de haut, grandissent avec l'écran et restent groupées au milieu d'une tablette. Dans une fenêtre trop basse (écran
  partagé, téléphone plié, petite tablette couchée), les dix chiffres tiennent sur deux rangées ; sur un téléphone étroit, leurs touches
  descendent à 41 pt de large, car quatre rangées cacheraient le score. Les chiffres suivent la taille de texte du téléphone jusqu'au
  double, et leurs touches avec eux.
- **Le pied de page s'efface pendant la saisie** quand il ne reste pas de place pour lui et la case (`useIsPadShortOfRoom`) : dans une
  fenêtre basse, ou au palier de texte `largest`. Il revient dès que le clavier se ferme.
- **Chaque doigt est suivi à part**, par un geste natif (`useKeyTouch`). React Native n'en suit qu'un, et Android attribue le second de
  deux pouces à la touche du premier : « 25 » s'écrirait « 22 ».
- **Une touche écrit dès que le doigt se pose, et se reprend** s'il glisse loin d'elle ou commence un geste du système, comme le retour
  d'Android. Un pouce qui roule un peu hors de la touche garde son chiffre, et un appui entre deux touches va à l'une d'elles.
  « Suivant », « OK » et fermer n'agissent qu'au lever du doigt. Effacer se répète tant qu'on le tient.
- **Sur iPhone, on ne quitte la saisie en glissant que depuis le bord gauche** : iOS 26 accepte ce geste partout dans une page, et un
  pouce qui dérape sur une touche fermerait le tour.
- **Une case reste un champ de texte**, qui n'ouvre pas le clavier du téléphone (`ScoreField`) : un clavier physique, un collage ou la
  voix y écrivent aussi, et les touches de Scorify continuent à la suite.
- **Une touche fait le bruit du clavier du téléphone** (`modules/key-sound`), par la voie que chaque système prévoit : elle se tait avec
  les sons de clavier d'un iPhone ou les sons de touche d'Android, sans réglage de plus dans l'app.
- **Ce qu'on tape se sent sous le doigt** : la vibration qu'Android réserve aux claviers, un choc léger sur iPhone. Un réglage à part la
  coupe (`KEY_HAPTICS`), visible quand le clavier de Scorify est activé et que l'app peut vibrer.
- **Une touche écrit dans le champ du moment**, même dessinée pour le précédent : après « Suivant », un pouce rapide se pose avant que
  la page soit redessinée. Et le pied de page ignore un second appui qui suit de près la fermeture : « OK » touché deux fois ne
  valide pas le tour.
- **Un lecteur d'écran suit la saisie** : il passe sur le pavé quand on touche une case, reste sur « Suivant » en entendant de qui est
  le score suivant, et revient à la case à la fermeture.
- **Sur iPhone, la page laisse toute la hauteur du clavier** (`KeyboardPadding`) : une feuille finit toujours au bas de la fenêtre.

Écarté : `InputAccessoryView`, que React Native abandonne ; une bibliothèque de pavé, car celles qui existent ne sont plus suivies ou
demandent un module natif.

**Conséquences.**

- Un champ de score dit ce qu'il accepte (`takes`), et non quel clavier ouvrir.
- Le module du son est du code natif : il arrive avec une version construite, pas avec une mise à jour à distance.
- Un iPhone ne joue ce son que pour un clavier visible : une vue sans hauteur à l'écran en tient lieu. Apple ne documente pas ce détail ;
  les touches se réécoutent à chaque version majeure d'iOS. Au pire, elles se taisent.
- Un clavier physique s'ajoute au score, sans le remplacer, si le doigt a d'abord glissé hors d'une touche du pavé.
- Sur iPhone, VoiceOver tient les touches pour celles d'un clavier. Android n'a pas ce rôle pour une touche dessinée par une app.
- Les réglages d'une partie (`NumberField`) gardent le clavier du téléphone.
