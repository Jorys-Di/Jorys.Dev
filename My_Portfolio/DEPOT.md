# Mettre un projet sur GitHub, soi-même

Deux choses différentes, qu'on confond souvent :

- **Git** tient l'histoire de ton projet, sur ta machine. Il marche sans internet.
- **GitHub** est un endroit où envoyer cette histoire, pour l'avoir ailleurs que
  sur ton disque et pouvoir la partager.

Tu fais d'abord la première, ensuite la seconde.

---

## Avant tout : deux pièges, chez toi

### Tu as deux comptes GitHub connectés

`Jorys-Di` et `angelo-devlab`. `gh` n'en utilise qu'un à la fois, et il crée le
dépôt sur **celui qui est actif**. Vérifie avant, toujours :

```bash
gh auth status
```

La ligne `Active account: true` te dit lequel. Pour changer :

```bash
gh auth switch -u Jorys-Di
```

### Les commits portent une identité

Celle-ci, posée une fois pour toutes sur ta machine :

```bash
git config --global user.name
git config --global user.email
```

Chez toi : `Jorys-Di` / `monkey.di.jorys@gmail.com`. Si tu crées un dépôt sur
`angelo-devlab` sans y penser, tes commits seront quand même signés `Jorys-Di`.
Pas grave, mais c'est bon à savoir.

---

## Une fois, au début d'un projet

Place-toi dans le dossier du projet, puis :

**1. Démarrer l'histoire.**

```bash
git init -b main
```

`-b main` nomme la première branche `main`. Sans ça tu peux tomber sur
`master`, l'ancien nom, et GitHub s'attend à `main`.

**2. Dire ce qu'on ne veut pas garder.**

Crée un fichier `.gitignore` à la racine. Le minimum sur un Mac :

```
.DS_Store
.vscode/
```

`.DS_Store` est un fichier caché que macOS sème dans chaque dossier. Il n'a
rien à faire dans l'histoire du projet.

**3. Regarder ce que Git voit.**

```bash
git status
```

Prends l'habitude de celle-là. Elle te dit toujours où tu en es.

**4. Tout prendre, et figer.**

```bash
git add -A
git commit -m "Premier jet"
```

`add` choisit ce qui entrera dans le prochain commit. `commit` le grave. Le
message décrit **ce que fait le changement**, pas les fichiers touchés.

**5. Créer le dépôt sur GitHub et l'envoyer.**

```bash
gh repo create portfolio --private --source=. --remote=origin --push
```

- `portfolio` — le nom du dépôt
- `--private` — personne ne le voit à part toi
- `--source=.` — le dossier où tu es
- `--remote=origin` — `origin` est le petit nom de GitHub dans ton projet
- `--push` — envoie le premier commit dans la foulée

C'est fini. `gh repo view --web` ouvre la page dans ton navigateur.

---

## Ensuite, tous les jours

Le cycle est toujours le même, trois commandes :

```bash
git status                       # qu'est-ce que j'ai changé ?
git add -A                       # je prends tout
git commit -m "Remplir le contenu d'à propos"
git push                         # je l'envoie sur GitHub
```

Commite souvent, par petits morceaux qui veulent dire quelque chose. Un commit
« j'ai rempli à propos » est utile ; un commit « modifs » qui touche trente
fichiers ne sert à rien le jour où tu cherches quand quelque chose a cassé.

### Voir où tu en es

```bash
git log --oneline -10            # les dix derniers commits
git diff                         # ce que j'ai changé depuis le dernier commit
```

### Revenir en arrière

```bash
git restore le/fichier.css       # annuler mes changements sur un fichier
git restore .                    # tout annuler depuis le dernier commit
```

Ces deux-là jettent du travail non commité, et c'est irrattrapable. Regarde
`git diff` avant.

---

## Passer le portfolio en public

À ne pas faire tant que ces points ne sont pas réglés :

1. **Plus aucun marqueur « à remplir »** sur le site.
2. **La police Clash Display.** Sa licence (`assets/fonts/FFL-ClashDisplay.txt`)
   autorise à l'héberger pour ton propre site, pas à la redistribuer. Un dépôt
   public la donne à qui veut la télécharger. Il faut la sortir du dépôt et la
   charger autrement, ou changer de police.
3. **Le modèle Sony Alpha.** Le site ne s'en sert plus, et ses dossiers ont été
   retirés (novembre 2026), mais sa licence Sketchfab interdit de le rediffuser.
   Supprimer le dossier ne suffit pas : il reste dans
   l'histoire du dépôt (le premier commit). Pour passer en public, repars d'un
   **nouveau dépôt, avec une histoire neuve**, sans ces fichiers.
4. **Ton adresse de commit.** Dans un dépôt public, elle se lit dans l'histoire.

Le plus simple, si tu veux juste un site en ligne : garder le dépôt privé et le
publier avec un hébergeur qui lit les dépôts privés (voir plus bas).

Une fois ces points réglés seulement :

```bash
gh repo edit --visibility public --accept-visibility-change-consequences
```

## Mettre le site en ligne

GitHub Pages sert le site directement depuis le dépôt : il est déjà statique,
il n'y a rien à compiler.

**Attention :** sur un compte gratuit, Pages ne marche que sur un dépôt
**public**. Tant que le tien est privé, il faut un abonnement payant, ou un autre
hébergeur qui sait lire un dépôt privé, comme Netlify ou Cloudflare Pages (offres à
vérifier le moment venu). Avant Pages, relis donc « Passer le portfolio en public ».

Le plus simple est la page du dépôt — **Settings → Pages**, choisir la branche
`main` et le dossier `/ (root)`. En ligne de commande, une fois :

```bash
gh api -X POST repos/Jorys-Di/portfolio/pages \
  -f "source[branch]=main" -f "source[path]=/"
```

L'adresse sera `https://jorys-di.github.io/portfolio/`. Après, chaque `git push`
met le site à jour tout seul.
