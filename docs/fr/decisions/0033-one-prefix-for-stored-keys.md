# 0033 — Les réglages ont un préfixe commun, et une liste fermée

**Statut.** Acceptée le 2026-11-19.

**Contexte.** Le stockage clé-valeur garde les réglages et les saisies en cours. Si chaque module y écrit la clé qu'il veut, deux
modules peuvent prendre la même, et personne ne sait dire tout ce que l'app garde.

**Décision.**

- Toute clé commence par `scorify.`. Le stockage pose ce préfixe, à un seul endroit (`platform/kvStorage.ts`) ; un module nomme ce
  qu'il garde, sans préfixe.
- Toutes les clés sont dans le type `SettingKey` (`lib/settingStorage.ts`). Une clé qui n'y est pas ne compile pas.
- Une valeur illisible, ou qu'une autre version a écrite, est remplacée par la valeur par défaut.

**Conséquences.** Ajouter un réglage, c'est ajouter sa clé à ce type. Changer le nom d'une clé remet le réglage à sa valeur par
défaut chez tout le monde.
