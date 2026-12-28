# 0046 — La note sur le magasin est demandée une fois, et sans contrepartie

**Statut.** Acceptée le 2026-12-26.

**Contexte.** Les premières notes comptent beaucoup au lancement. Android et iOS offrent une fenêtre de note dans l'app, mais ils
la limitent : ouverte depuis un bouton, elle peut ne pas s'afficher, sans le dire. Les deux magasins demandent aussi d'attendre que
la personne connaisse l'app, et interdisent d'échanger une note contre quoi que ce soit.

**Décision.**

- **L'app la demande une seule fois**, après cinq parties jouées et terminées sur deux jours différents. Le compte se lit dans les
  parties enregistrées.
- **Elle vient au retour à l'accueil depuis un écran de fin**, jamais pendant une partie ni avant une revanche.
- **Elle attend un bon moment** : jamais pendant la visite guidée, ni après une erreur survenue depuis l'ouverture de l'app.
- **« Noter Scorify », dans les réglages, ouvre la page du magasin** : là, l'appui fait toujours quelque chose.
- **Rien n'est offert ni retenu en échange**, et aucune question ne la précède.
- **Sans page sur le magasin, rien ne s'affiche** : ni ligne, ni demande.

Écarté : réserver des thèmes à ceux qui notent, ce que les magasins interdisent.

**Conséquences.**

- L'app ne sait ni si la fenêtre s'est affichée, ni si une note a été donnée.
- Une demande que le téléphone refuse est notée dans le journal, et reste à faire.
- Une sauvegarde restaurée apporte ses parties : la demande peut venir dès la première partie finie ensuite.
